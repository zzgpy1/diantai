import { reactive } from 'vue'
import pkg from '@/../package.json'
import { platform } from '@/utils/platform'
import {
  checkForUpdate,
  getCurrentVersion,
  mirrorUrls,
  pickReachable,
  type ReleaseInfo
} from '@/services/versionCheck'
import { getUpdateProxy } from '@/services/updateProxy'

export { getUpdateProxy, setUpdateProxy } from '@/services/updateProxy'

export type UpdatePhase =
  | 'idle'
  | 'checking'
  | 'available'
  | 'downloading'
  | 'installing'
  | 'latest'
  | 'error'

export interface UpdateState {
  phase: UpdatePhase
  /** 0~100，安卓端原生下载拿不到进度时就一直是 0 */
  percent: number
  /** 已下载字节 / 总字节，桌面端用来显示 xx MB / yy MB */
  received: number
  total: number
  latest: ReleaseInfo | null
  message: string
  current: string
}

export const updateState = reactive<UpdateState>({
  phase: 'idle',
  percent: 0,
  received: 0,
  total: 0,
  latest: null,
  message: '',
  current: getCurrentVersion()
})

const set = (patch: Partial<UpdateState>) => Object.assign(updateState, patch)

export const isUpdating = () =>
  updateState.phase === 'downloading' || updateState.phase === 'installing'

/** 当前平台该用的资产直链（桌面 exe / 安卓 apk） */
const assetUrl = (info: ReleaseInfo): string | undefined => {
  if (platform.getPlatform() === 'capacitor') return info.apkUrl
  if (platform.isDesktop()) return info.exeUrl
  return undefined
}

/** 检查更新；silent=true 时只在真发现有新版时改状态，不打扰 */
export const refreshUpdate = async (silent = false): Promise<UpdateState> => {
  if (silent && (isUpdating() || updateState.phase === 'available')) return updateState
  set({ phase: 'checking', message: '正在检查更新…' })
  try {
    const r = await checkForUpdate()
    if (r.error) {
      set({ phase: 'error', message: r.error })
      return updateState
    }
    if (r.hasUpdate && r.latest) {
      set({
        phase: 'available',
        latest: r.latest,
        message: `发现新版本 v${r.latest.version}`
      })
    } else {
      set({ phase: 'latest', latest: null, message: `已是最新版本 v${r.current}` })
    }
  } catch (e) {
    set({ phase: 'error', message: (e as Error)?.message || '检查更新失败' })
  }
  return updateState
}

/** 桌面端：把进度事件接进状态 */
let detachProgress: (() => void) | null = null
const bindDesktopProgress = () => {
  if (detachProgress) return
  const api = window.electronAPI
  if (!api?.onUpdateProgress) return
  detachProgress = api.onUpdateProgress((p) => {
    set({
      phase: 'downloading',
      percent: Math.max(0, Math.min(100, p.percent || 0)),
      received: p.received || 0,
      total: p.total || 0,
      message: ''
    })
  })
}

/** 桌面端：主进程下载 + 拉起安装包 */
const runDesktop = async (info: ReleaseInfo): Promise<boolean> => {
  const api = window.electronAPI
  if (!api?.downloadUpdate) {
    set({ phase: 'error', message: '当前客户端不支持应用内更新，请到 Release 页手动下载' })
    return false
  }
  const proxy = getUpdateProxy()
  // 有代理时直连排第一（最快）；没代理就先走公共中转，别死磕 GitHub 直链
  const urls = mirrorUrls(info.exeUrl, !!proxy)
  if (!urls.length) {
    set({ phase: 'error', message: '这个版本没有 Windows 安装包' })
    return false
  }
  bindDesktopProgress()
  set({
    phase: 'downloading',
    percent: 0,
    received: 0,
    total: 0,
    message: `正在下载 v${info.version}…`
  })
  // 文件名保持纯 ASCII：主进程要用 VBS 拉起安装包，中文路径在脚本里容易出岔子
  const res = await api.downloadUpdate(
    urls,
    `diantai-setup-${info.version}.exe`,
    proxy || undefined
  )
  const filePath = typeof res === 'string' ? res : res?.path
  if (!filePath) {
    const why = (typeof res === 'object' && res?.error) || '所有下载通道均失败'
    set({ phase: 'error', message: `下载失败：${why}` })
    return false
  }
  set({ phase: 'installing', percent: 100, message: '下载完成，应用会自动退出并启动安装程序…' })
  const started = await api.installDownloaded(filePath)
  if (!started) {
    set({
      phase: 'error',
      message: '安装包校验未通过或无法启动，点下面用浏览器重新下载'
    })
    return false
  }
  return true
}

/** 安卓端：原生下载 APK，然后交给系统安装器 */
const runAndroid = async (info: ReleaseInfo): Promise<boolean> => {
  const urls = mirrorUrls(info.apkUrl)
  if (!urls.length) {
    set({ phase: 'error', message: '这个版本没有安卓安装包' })
    return false
  }
  set({ phase: 'downloading', percent: 0, message: `正在下载 v${info.version}…` })

  let Filesystem: any = null
  let Directory: any = null
  let FileOpener: any = null
  try {
    const fs = await import('@capacitor/filesystem')
    Filesystem = fs.Filesystem
    Directory = fs.Directory
  } catch (e) {
    console.warn('[更新] Filesystem 不可用:', e)
  }
  try {
    const fo = await import('@capacitor-community/file-opener')
    FileOpener = fo.FileOpener
  } catch (e) {
    console.warn('[更新] FileOpener 不可用:', e)
  }

  // 原生下载（不受 WebView 跨域限制），逐个中转试
  if (Filesystem && FileOpener) {
    const fileName = `diantai-${info.version}.apk`
    for (const url of urls) {
      try {
        console.log('[更新] 尝试下载:', url)
        try {
          await Filesystem.deleteFile({ path: fileName, directory: Directory.Documents })
        } catch {
          /* 首次没有旧文件，忽略 */
        }
        const res = await Filesystem.downloadFile({
          url,
          path: fileName,
          directory: Directory.Documents
        })
        const filePath: string = res?.path || fileName
        console.log('[更新] 下载完成:', filePath)
        set({ phase: 'installing', percent: 100, message: '下载完成，正在打开安装程序…' })
        await FileOpener.open({
          filePath,
          contentType: 'application/vnd.android.package-archive'
        })
        return true
      } catch (e) {
        console.warn('[更新] 这个通道下载失败:', url, (e as Error)?.message)
      }
    }
  }

  // 兜底：用系统浏览器打开中转直链（不用开代理也能下）
  try {
    const target = (await pickReachable(info.apkUrl)) || urls[0]
    const { Browser } = await import('@capacitor/browser')
    await Browser.open({ url: target })
    set({ phase: 'idle', percent: 0, message: '已转到浏览器下载，装完覆盖安装即可' })
    return true
  } catch (e) {
    set({ phase: 'error', message: '打开下载页失败：' + ((e as Error)?.message || '') })
    return false
  }
}

/** 开始更新（按平台自动选择路径） */
export const startUpdate = async (): Promise<boolean> => {
  const info = updateState.latest
  if (!info) {
    await refreshUpdate()
    if (!updateState.latest) {
      set({ phase: 'error', message: '还没检查到新版本' })
      return false
    }
    return startUpdate()
  }
  if (isUpdating()) return false

  if (platform.isDesktop() && window.electronAPI?.downloadUpdate) {
    return runDesktop(info)
  }
  if (platform.getPlatform() === 'capacitor') {
    return runAndroid(info)
  }

  // 网页版：新标签打开可选通道
  const url = (await pickReachable(info.apkUrl || info.exeUrl)) || info.pageUrl
  window.open(url, '_blank', 'noopener')
  set({ phase: 'idle', message: '已打开下载页' })
  return true
}

/** 每次启动后延迟一点自动静默检查一次 */
export const autoCheckOnBoot = (delayMs = 4000) => {
  setTimeout(() => {
    void refreshUpdate(true)
  }, delayMs)
}

export const currentVersion = () => pkg.version

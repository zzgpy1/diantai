import pkg from '@/../package.json'
import { platform } from '@/utils/platform'
import { getUpdateProxy } from '@/services/updateProxy'

export interface ReleaseInfo {
  version: string
  /** 安卓安装包直链（有 apk 资产时） */
  apkUrl?: string
  /** Windows 安装包直链（有 exe 资产时） */
  exeUrl?: string
  /** Release 页面，兜底用它 */
  pageUrl: string
  releaseNotes?: string
}

const REPO = 'zzgpy1/diantai'
const GH_API = `https://api.github.com/repos/${REPO}/releases/latest`
// 直连不通时走公共中转（家里的 gh-proxy.19860519.xyz 已失效，已剔除）
const MIRROR_API = `https://gh-proxy.com/https://api.github.com/repos/${REPO}/releases/latest`
const API_URLS = [GH_API, MIRROR_API]

/**
 * Release 资产下载的中转前缀（顺序即优先级）。
 * GitHub 直链在国内常常连不上，走这些中转就不用开代理。
 */
export const GH_MIRRORS = ['https://gh-proxy.com/', 'https://ghproxy.net/', 'https://ghfast.top/']

/**
 * 把一个 GitHub 直链展开成「各中转 + 直连」的候选列表（去重，保持顺序）。
 * directFirst=true 时直连排第一：桌面端走 Chromium 网络栈，用户开着代理时直连最快，
 * 公共中转反而限速；安卓端的原生下载不走系统代理，所以默认先走中转。
 */
export const mirrorUrls = (raw?: string, directFirst = false): string[] => {
  if (!raw) return []
  const out: string[] = []
  const push = (u: string) => {
    if (u && !out.includes(u)) out.push(u)
  }
  if (directFirst) push(raw)
  for (const prefix of GH_MIRRORS) push(`${prefix}${raw}`)
  if (!directFirst) push(raw)
  return out
}

/** 挨个试，返回第一个能拿到 200/206 的地址；全不通返回 null */
export const pickReachable = async (raw?: string, timeoutMs = 8000): Promise<string | null> => {
  const list = mirrorUrls(raw)
  for (const u of list) {
    try {
      const ctrl = new AbortController()
      const timer = setTimeout(() => ctrl.abort(), timeoutMs)
      const res = await fetch(u, {
        method: 'GET',
        headers: { Range: 'bytes=0-1023', 'User-Agent': `${REPO}/${pkg.version}` },
        signal: ctrl.signal
      })
      clearTimeout(timer)
      if (res.ok || res.status === 206) {
        res.body?.cancel?.()
        console.log('[更新] 可用下载通道:', u)
        return u
      }
      console.warn(`[更新] 通道不可用 ${res.status}:`, u)
    } catch (e) {
      console.warn('[更新] 通道探测失败:', u, (e as Error)?.message)
    }
  }
  return null
}

export const getCurrentVersion = (): string => pkg.version

const toReleaseInfo = (data: any): ReleaseInfo | null => {
  if (!data || !data.tag_name) return null
  const tag: string = data.tag_name
  const version = tag.startsWith('v') ? tag.substring(1) : tag
  const assets: any[] = data.assets || []
  const apk = assets.find((a) => String(a.name).toLowerCase().endsWith('.apk'))
  const exe = assets.find((a) => String(a.name).toLowerCase().endsWith('.exe'))
  return {
    version,
    apkUrl: apk?.browser_download_url,
    exeUrl: exe?.browser_download_url,
    pageUrl: data.html_url || `https://github.com/${REPO}/releases/latest`,
    releaseNotes: data.body
  }
}

/**
 * 获取最新 Release：Electron 走主进程 IPC（带 UA/超时/镜像兜底），
 * 其它环境走 fetch，直连失败再试镜像。
 */
export const fetchLatestRelease = async (): Promise<ReleaseInfo | null> => {
  const proxy = getUpdateProxy()
  if (platform.isDesktop() && window.electronAPI?.fetchLatestRelease) {
    try {
      const data = await window.electronAPI.fetchLatestRelease(proxy || undefined)
      const info = toReleaseInfo(data)
      if (info) {
        console.log('[更新] IPC 获取成功:', info.version)
        return info
      }
      console.warn('[更新] IPC 未拿到有效数据，降级到 fetch')
    } catch (e) {
      console.warn('[更新] IPC 失败，降级到 fetch:', e)
    }
  }

  for (const url of API_URLS) {
    try {
      const response = await fetch(url, {
        headers: {
          Accept: 'application/vnd.github.v3+json',
          'User-Agent': `${REPO}/${pkg.version}`
        }
      })
      if (!response.ok) {
        console.warn(`[更新] ${url} HTTP ${response.status}`)
        continue
      }
      const info = toReleaseInfo(await response.json())
      if (info) {
        console.log('[更新] fetch 获取成功:', info.version)
        return info
      }
    } catch (e) {
      console.warn(`[更新] ${url} 请求失败:`, e)
    }
  }
  return null
}

export const compareVersions = (v1: string, v2: string): number => {
  const p1 = v1.split('.').map(Number)
  const p2 = v2.split('.').map(Number)
  for (let i = 0; i < Math.max(p1.length, p2.length); i++) {
    const n1 = p1[i] || 0
    const n2 = p2[i] || 0
    if (n1 > n2) return 1
    if (n1 < n2) return -1
  }
  return 0
}

export interface UpdateResult {
  hasUpdate: boolean
  current: string
  latest?: ReleaseInfo
  error?: string
}

export const checkForUpdate = async (): Promise<UpdateResult> => {
  const current = getCurrentVersion()
  const latest = await fetchLatestRelease()
  if (!latest) {
    return { hasUpdate: false, current, error: '获取更新信息失败，请检查网络后重试' }
  }
  const hasUpdate = compareVersions(current, latest.version) < 0
  console.log(`[更新] 当前 ${current} / 最新 ${latest.version} / 有更新 ${hasUpdate}`)
  return { hasUpdate, current, latest }
}

/** 按当前平台挑下载地址：桌面优先 exe，安卓优先 apk，网页给 release 页 */
export const pickDownloadUrl = (info: ReleaseInfo): string => {
  if (platform.getPlatform() === 'capacitor') return info.apkUrl || info.pageUrl
  if (platform.isDesktop()) return info.exeUrl || info.pageUrl
  return info.pageUrl
}

/** 用系统能力打开下载地址（桌面走 shell，安卓走系统浏览器，网页走新标签） */
export const openDownload = async (info: ReleaseInfo): Promise<void> => {
  const target = pickDownloadUrl(info)
  if (platform.isDesktop() && window.electronAPI?.openExternal) {
    await window.electronAPI.openExternal(target)
    return
  }
  if (platform.getPlatform() === 'capacitor') {
    try {
      const { Browser } = await import('@capacitor/browser')
      await Browser.open({ url: target })
      return
    } catch (e) {
      console.warn('[更新] Browser 插件不可用，退回新窗口:', e)
    }
  }
  window.open(target, '_blank', 'noopener')
}

/**
 * Tauri 桌面端桥。
 *
 * 思路：不改造任何业务代码，而是在 Tauri 环境里注入一个与 Electron preload
 * 暴露的 window.electronAPI 形状完全一致的对象。这样 platform 检测、更新器、
 * 外链打开全都不需要分支判断，Electron 与 Tauri 两套壳共用同一份前端逻辑。
 */

type UpdateProgress = { percent?: number; received?: number; total?: number }

const isTauri = (): boolean => {
  if (typeof window === 'undefined') return false
  const w = window as any
  return !!(w.__TAURI_INTERNALS__ || w.__TAURI__)
}

/** Tauri 的 IPC 只能在确认是 Tauri 环境后动态导入，网页/安卓端不会加载这些包 */
const invoke = async <T>(cmd: string, args?: Record<string, unknown>): Promise<T> => {
  const core = await import('@tauri-apps/api/core')
  return core.invoke<T>(cmd, args)
}

const listen = async (event: string, cb: (payload: any) => void) => {
  const ev = await import('@tauri-apps/api/event')
  const un = await ev.listen(event, (e) => cb(e.payload))
  return () => {
    void un()
  }
}

/** 事件监听是异步注册的，接口要求同步返回取消函数，这里用一次性的空壳兜住 */
const listenSync = (event: string, cb: (payload: any) => void) => {
  let disposed = false
  let off: (() => void) | null = null
  void (async () => {
    const remove = await listen(event, (p) => {
      if (!disposed) cb(p)
    })
    if (disposed) remove()
    else off = remove
  })()
  return () => {
    disposed = true
    off?.()
  }
}

export function installTauriBridge(): boolean {
  if (!isTauri()) return false
  const w = window as any
  if (w.electronAPI) return true

  w.electronAPI = {
    getVersion: () => invoke<string>('get_version'),

    fetchLatestRelease: (proxy?: string) =>
      invoke<any>('fetch_latest_release', { proxy: proxy || null }),

    downloadUpdate: (urls: string[], fileName: string, proxy?: string) =>
      invoke<{ path: string | null; error: string }>('download_update', {
        urls,
        fileName,
        proxy: proxy || null
      }),

    installDownloaded: (filePath: string) =>
      invoke<boolean>('install_downloaded', { filePath }),

    openExternal: (url: string) => invoke<boolean>('open_external', { url }),

    onUpdateProgress: (cb: (p: UpdateProgress) => void) =>
      listenSync('update-progress', cb),

    // Tauri 版没有 electron-updater 那套事件，留空实现保持接口一致
    onUpdateAvailable: () => () => {},
    onUpdateDownloaded: () => () => {},
    onUpdateNotAvailable: () => () => {},
    onUpdateError: () => () => {},
    installUpdate: () => invoke<boolean>('open_external', {
      url: 'https://github.com/zzgpy1/diantai/releases/latest'
    })
  }
  return true
}

export const inTauri = isTauri

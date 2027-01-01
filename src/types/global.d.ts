export {}

declare global {
  interface Window {
    electronAPI?: {
      installUpdate: () => Promise<void>
      getVersion: () => Promise<string>
      openExternal: (url: string) => Promise<boolean>
      onUpdateAvailable: (cb: (p: { version?: string }) => void) => () => void
      onUpdateDownloaded: (cb: (p: { version?: string }) => void) => () => void
      onUpdateNotAvailable: (cb: (p: { version?: string }) => void) => () => void
      onUpdateProgress: (cb: (p: { percent?: number }) => void) => () => void
      onUpdateError: (cb: (p: { message?: string }) => void) => () => void
      fetchLatestRelease: () => Promise<any>
      /** 主进程内下载更新包（自己试多个中转），返回落盘路径或 null */
      downloadUpdate: (urls: string[], fileName: string) => Promise<string | null>
      /** 跑刚下好的安装包并退出 */
      installDownloaded: (filePath: string) => Promise<boolean>
    }
  }
}

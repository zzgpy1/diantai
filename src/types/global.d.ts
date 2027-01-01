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
      onUpdateProgress: (
        cb: (p: { percent?: number; received?: number; total?: number }) => void
      ) => () => void
      onUpdateError: (cb: (p: { message?: string }) => void) => () => void
      fetchLatestRelease: () => Promise<any>
      /** 主进程内下载更新包（自己试多个中转），成功给落盘路径，失败给原因 */
      downloadUpdate: (
        urls: string[],
        fileName: string
      ) => Promise<{ path: string | null; error: string } | string | null>
      /** 跑刚下好的安装包并退出 */
      installDownloaded: (filePath: string) => Promise<boolean>
    }
  }
}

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
    }
  }
}

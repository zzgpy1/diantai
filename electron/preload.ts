import { contextBridge, ipcRenderer } from 'electron'

type Payload = {
  version?: string
  percent?: number
  received?: number
  total?: number
  message?: string
}
type Listener = (p: Payload) => void

const on = (channel: string, cb: Listener) => {
  const handler = (_e: unknown, p: Payload) => cb(p || {})
  ipcRenderer.on(channel, handler)
  return () => ipcRenderer.removeListener(channel, handler)
}

contextBridge.exposeInMainWorld('electronAPI', {
  installUpdate: () => ipcRenderer.invoke('install-update'),
  getVersion: () => ipcRenderer.invoke('get-version'),
  openExternal: (url: string) => ipcRenderer.invoke('open-external', url),
  onUpdateAvailable: (cb: Listener) => on('update-available', cb),
  onUpdateDownloaded: (cb: Listener) => on('update-downloaded', cb),
  onUpdateNotAvailable: (cb: Listener) => on('update-not-available', cb),
  onUpdateProgress: (cb: Listener) => on('update-progress', cb),
  onUpdateError: (cb: Listener) => on('update-error', cb),
  fetchLatestRelease: () => ipcRenderer.invoke('fetch-latest-release'),
  downloadUpdate: (urls: string[], fileName: string) =>
    ipcRenderer.invoke('download-update', urls, fileName),
  installDownloaded: (filePath: string) => ipcRenderer.invoke('install-downloaded', filePath)
})

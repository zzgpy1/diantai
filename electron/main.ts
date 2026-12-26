import { app, BrowserWindow, ipcMain, shell } from 'electron'
import { autoUpdater } from 'electron-updater'
import * as path from 'path'
import * as url from 'url'
import https from 'https'
import http from 'http'

let mainWindow: BrowserWindow | null = null

const REPO = 'zzgpy1/diantai'
const UA = 'diantai-desktop-updater'
// GitHub API 直连不通时的镜像兜底（家里 NAS 上的 gh-proxy Worker）
const API_MIRRORS = [
  `https://api.github.com/repos/${REPO}/releases/latest`,
  `https://gh-proxy.19860519.xyz/https://api.github.com/repos/${REPO}/releases/latest`
]

/** 带 UA / 超时 / 重定向的 GET，返回解析后的对象，失败返回 null */
function getJSON(target: string, timeoutMs = 12000): Promise<any> {
  return new Promise((resolve) => {
    let done = false
    const finish = (v: any) => {
      if (done) return
      done = true
      resolve(v)
    }
    const req = https.get(
      target,
      {
        headers: {
          'User-Agent': UA,
          Accept: 'application/vnd.github.v3+json'
        }
      },
      (res) => {
        // 跟随重定向（镜像 Worker 常见 302）
        if ((res.statusCode === 301 || res.statusCode === 302) && res.headers.location) {
          res.resume()
          const next = res.headers.location.startsWith('http')
            ? res.headers.location
            : new URL(res.headers.location, target).toString()
          const mod = next.startsWith('https') ? https : http
          mod
            .get(
              next,
              { headers: { 'User-Agent': UA, Accept: 'application/vnd.github.v3+json' } },
              (r2) => {
                let buf = ''
                r2.on('data', (c) => (buf += c))
                r2.on('end', () => {
                  try {
                    finish(JSON.parse(buf))
                  } catch {
                    finish(null)
                  }
                })
              }
            )
            .on('error', () => finish(null))
          return
        }
        let data = ''
        res.on('data', (chunk) => (data += chunk))
        res.on('end', () => {
          try {
            finish(JSON.parse(data))
          } catch {
            console.warn(`[更新] ${target} 返回非 JSON，status=${res.statusCode}`)
            finish(null)
          }
        })
      }
    )
    req.setTimeout(timeoutMs, () => {
      console.warn(`[更新] ${target} 超时`)
      req.destroy()
      finish(null)
    })
    req.on('error', (err) => {
      console.warn(`[更新] ${target} 请求失败:`, err.message)
      finish(null)
    })
  })
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
      webSecurity: false,
      allowRunningInsecureContent: false
    },
    icon: path.join(__dirname, 'build/icon.ico')
  })

  const indexPath = path.join(__dirname, '../dist/index.html')
  const startUrl = url.format({
    pathname: indexPath,
    protocol: 'file:',
    slashes: true
  })

  mainWindow.loadURL(startUrl).catch((err: Error) => {
    console.error('加载失败:', err)
    setTimeout(() => mainWindow?.reload(), 2000)
  })

  mainWindow.webContents.on('did-fail-load', () => {
    setTimeout(() => mainWindow?.reload(), 3000)
  })

  if (process.env.NODE_ENV === 'development') {
    mainWindow.webContents.openDevTools()
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })

  setupAutoUpdater()
}

/** 自动更新：每一步都写日志并投递给渲染进程，避免静默失败 */
function setupAutoUpdater() {
  autoUpdater.logger = console
  autoUpdater.autoDownload = true
  autoUpdater.autoInstallOnAppQuit = true

  autoUpdater.on('checking-for-update', () => console.log('[更新] 正在检查更新…'))
  autoUpdater.on('update-available', (info) => {
    console.log('[更新] 发现新版本:', info.version)
    mainWindow?.webContents.send('update-available', { version: info.version })
  })
  autoUpdater.on('update-not-available', (info) => {
    console.log('[更新] 已是最新版本:', info.version)
    mainWindow?.webContents.send('update-not-available', { version: info.version })
  })
  autoUpdater.on('download-progress', (p) => {
    mainWindow?.webContents.send('update-progress', { percent: Math.round(p.percent) })
  })
  autoUpdater.on('update-downloaded', (info) => {
    console.log('[更新] 下载完成:', info.version)
    mainWindow?.webContents.send('update-downloaded', { version: info.version })
  })
  autoUpdater.on('error', (err) => {
    console.error('[更新] 自动更新出错:', err?.message)
    mainWindow?.webContents.send('update-error', { message: err?.message || String(err) })
  })

  autoUpdater.checkForUpdates().catch((e) => {
    console.warn('[更新] 首次检查失败:', e?.message)
  })

  // 每 6 小时复查一次，别只靠启动那一次
  setInterval(
    () => {
      autoUpdater.checkForUpdates().catch(() => {})
    },
    6 * 60 * 60 * 1000
  )
}

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

ipcMain.handle('install-update', () => {
  autoUpdater.quitAndInstall()
})

ipcMain.handle('get-version', () => app.getVersion())

ipcMain.handle('open-external', async (_e, target: string) => {
  if (!target) return false
  await shell.openExternal(target)
  return true
})

// ✅ IPC：获取最新 Release（主进程请求，带 UA/超时/镜像兜底）
ipcMain.handle('fetch-latest-release', async () => {
  for (const target of API_MIRRORS) {
    const json = await getJSON(target)
    if (json && json.tag_name) {
      console.log('[更新] 获取成功:', json.tag_name, '来自', target)
      return json
    }
  }
  console.warn('[更新] 所有源均失败')
  return null
})

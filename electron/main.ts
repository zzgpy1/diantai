import { app, BrowserWindow, ipcMain, shell, net } from 'electron'
import * as path from 'path'
import * as url from 'url'
import * as fs from 'fs'
import { spawn } from 'child_process'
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

/**
 * 下载一个文件到 dest，边下边回报百分比；成功（拿到足够字节）返回 true。
 * 用 Electron 的 net 模块而不是 Node 的 https：
 * Node 的 https 不认系统代理，用户开着代理也照样直连 GitHub，慢得离谱；
 * net 走 Chromium 网络栈，系统/客户端代理设置自动生效。
 */
function downloadOnce(
  target: string,
  dest: string,
  onProgress: (pct: number) => void
): Promise<boolean> {
  return new Promise((resolve) => {
    let settled = false
    let got = 0
    let ws: fs.WriteStream | null = null
    const finish = (ok: boolean) => {
      if (settled) return
      settled = true
      clearInterval(watchdog)
      resolve(ok)
    }
    const cleanupFile = () => {
      try {
        ws?.destroy()
      } catch {
        /* ignore */
      }
      try {
        if (fs.existsSync(dest)) fs.unlinkSync(dest)
      } catch {
        /* ignore */
      }
    }

    let lastTick = Date.now()
    const watchdog = setInterval(() => {
      if (settled) return
      if (Date.now() - lastTick > 25000) {
        console.warn('[更新] 25 秒无数据，放弃该通道')
        try {
          req.abort()
        } catch {
          /* ignore */
        }
        cleanupFile()
        finish(false)
      }
    }, 3000)

    const req = net.request({ url: target, method: 'GET', redirect: 'follow' })
    req.setHeader('User-Agent', UA)
    req.setHeader('Accept', '*/*')

    req.on('response', (res) => {
      const code = res.statusCode || 0
      if (code !== 200 && code !== 206) {
        console.warn(`[更新] 下载 ${target} 返回 ${code}`)
        res.on('data', () => {
          /* 丢弃 */
        })
        res.on('end', () => finish(false))
        return
      }
      const total = Number(res.headers['content-length'] || 0)
      console.log(
        `[更新] 开始下载 ${(total / 1048576).toFixed(1)}MB ← ${target.slice(0, 80)}`
      )
      ws = fs.createWriteStream(dest)
      res.on('data', (chunk: Buffer) => {
        got += chunk.length
        lastTick = Date.now()
        if (total) onProgress(Math.min(99, Math.round((got * 100) / total)))
        ws?.write(chunk)
      })
      res.on('end', () => {
        lastTick = Date.now()
        ws?.end()
        ws?.on('close', () => {
          // 完整下载且体积正常才算成功（安装包至少几 MB）
          const ok = got > 1024 * 1024
          if (!ok) cleanupFile()
          finish(ok)
        })
      })
      res.on('error', (e: Error) => {
        console.warn('[更新] 响应出错:', e?.message)
        cleanupFile()
        finish(false)
      })
    })

    req.on('error', (e: Error) => {
      console.warn(`[更新] 请求失败 ${target.slice(0, 60)}: ${e?.message}`)
      cleanupFile()
      finish(false)
    })
    req.on('abort', () => {
      cleanupFile()
      finish(false)
    })

    req.end()
  })
}

/** 逐个候选通道试下载，成功返回落盘路径 */
async function downloadFromMirrors(urls: string[], fileName: string): Promise<string | null> {
  if (!Array.isArray(urls) || !urls.length) return null
  const safeName = path.basename(fileName || 'update.exe').replace(/[\\/:*?"<>|]/g, '_')
  const dest = path.join(app.getPath('temp'), safeName)
  try {
    if (fs.existsSync(dest)) fs.unlinkSync(dest)
  } catch {
    /* ignore */
  }
  for (const target of urls) {
    console.log('[更新] 尝试下载通道:', target.slice(0, 90))
    try {
      const ok = await downloadOnce(target, dest, (pct) => {
        mainWindow?.webContents.send('update-progress', { percent: pct })
      })
      if (ok) {
        const size = fs.statSync(dest).size
        console.log(`[更新] 下载完成 ${dest} (${(size / 1048576).toFixed(1)}MB)`)
        return dest
      }
    } catch (e) {
      console.warn('[更新] 该通道失败:', (e as Error)?.message)
    }
  }
  console.warn('[更新] 所有通道均失败')
  return null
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
}

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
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

// ✅ IPC：应用内下载更新包（主进程下载，不受渲染层跨域/代理影响）
ipcMain.handle('download-update', async (_e, urls: string[], fileName: string) => {
  return downloadFromMirrors(urls, fileName)
})

// ✅ IPC：跑刚下好的安装包
// 顺序很关键：必须先把自己彻底退掉，再让一个独立进程去拉起安装程序。
// 之前是「先启动安装包、900ms 后再 quit」，NSIS 一检测到应用还在运行就直接报错，
// 用户只能手动关掉应用再点一次。
ipcMain.handle('install-downloaded', async (_e, filePath: string) => {
  try {
    if (!filePath || !fs.existsSync(filePath)) return false
    const ext = path.extname(filePath).toLowerCase()
    if (ext !== '.exe') return false

    // 用一个游离的 cmd 等着我们退出，然后再启动安装包（detached 后父进程退出也不受影响）
    const cmd = `timeout /t 3 /nobreak >nul & start "" "${filePath}"`
    spawn('cmd.exe', ['/c', cmd], {
      detached: true,
      stdio: 'ignore',
      windowsHide: true
    }).unref()

    // 给渲染进程留一点时间收提示，然后立刻退出（不走优雅关闭，避免窗口事件拖延）
    setTimeout(() => {
      try {
        app.exit(0)
      } catch {
        app.quit()
      }
    }, 300)
    return true
  } catch (e) {
    console.error('[更新] 启动安装包失败:', (e as Error)?.message)
    return false
  }
})

// 兼容旧调用：老前端只会调 installUpdate（此时没下过包，指个路）
ipcMain.handle('install-update', async () => {
  await shell.openExternal(`https://github.com/${REPO}/releases/latest`)
})

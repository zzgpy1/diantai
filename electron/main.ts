import { app, BrowserWindow, ipcMain, shell, net } from 'electron'
import * as path from 'path'
import * as url from 'url'
import * as fs from 'fs'
import { spawn } from 'child_process'

let mainWindow: BrowserWindow | null = null

const REPO = 'zzgpy1/diantai'
const UA = 'diantai-desktop-updater'
// GitHub API 直连不通时的镜像兜底（gh-proxy.19860519.xyz 已失效，换 gh-proxy.com）
const API_MIRRORS = [
  `https://api.github.com/repos/${REPO}/releases/latest`,
  `https://gh-proxy.com/https://api.github.com/repos/${REPO}/releases/latest`,
  `https://ghproxy.net/https://api.github.com/repos/${REPO}/releases/latest`
]

/**
 * 带 UA / 超时 / 重定向的 GET，返回解析后的对象，失败返回 null。
 * 用 net 而不是 https：Chromium 网络栈才会读系统代理，用户开了代理才真的生效。
 */
function getJSON(target: string, timeoutMs = 12000): Promise<any> {
  return new Promise((resolve) => {
    let done = false
    const finish = (v: any) => {
      if (done) return
      done = true
      resolve(v)
    }
    const req = net.request({ url: target, method: 'GET', redirect: 'follow' })
    req.setHeader('User-Agent', UA)
    req.setHeader('Accept', 'application/vnd.github.v3+json')
    req.on('response', (res) => {
      const code = res.statusCode || 0
      if (code !== 200) {
        console.warn(`[更新] ${target.slice(0, 70)} 返回 ${code}`)
        res.on('data', () => {
          /* 丢弃 */
        })
        res.on('end', () => finish(null))
        return
      }
      let data = ''
      res.on('data', (chunk: Buffer) => (data += chunk.toString('utf8')))
      res.on('end', () => {
        try {
          finish(JSON.parse(data))
        } catch {
          console.warn(`[更新] ${target.slice(0, 70)} 返回非 JSON`)
          finish(null)
        }
      })
    })
    req.on('error', (err: Error) => {
      console.warn(`[更新] ${target.slice(0, 70)} 请求失败:`, err?.message)
      finish(null)
    })
    setTimeout(() => {
      if (done) return
      try {
        req.abort()
      } catch {
        /* ignore */
      }
      finish(null)
    }, timeoutMs)
    req.end()
  })
}

/** 校验是不是一个 Windows 可执行文件（PE 文件头 "MZ"），防止拿半截文件去跑 */
function looksLikeExe(file: string): boolean {
  try {
    const fd = fs.openSync(file, 'r')
    const buf = Buffer.alloc(2)
    fs.readSync(fd, buf, 0, 2, 0)
    fs.closeSync(fd)
    return buf[0] === 0x4d && buf[1] === 0x5a
  } catch {
    return false
  }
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
  onProgress: (p: { percent: number; received: number; total: number }) => void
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
        // 即使服务端不给 content-length（分块传输），也把已下载字节报上去，进度条能动
        const percent = total ? Math.min(99, Math.round((got * 100) / total)) : 0
        onProgress({ percent, received: got, total })
        ws?.write(chunk)
      })
      res.on('end', () => {
        lastTick = Date.now()
        if (!ws) return finish(false)
        ws.on('close', () => {
          // 严格校验：有总长就必须一字不差地收齐，且文件头得是 PE（MZ），
          // 否则「通道半路断开但已收 1MB」也会被当成成功，装残缺包必崩。
          const sizeOk = total
            ? Math.abs(got - total) <= 1024
            : got >= 8 * 1048576
          const ok = sizeOk && looksLikeExe(dest)
          if (!ok) {
            console.warn(
              `[更新] 完整性校验失败 got=${got} total=${total} pe=${looksLikeExe(dest)}`
            )
            cleanupFile()
          }
          finish(ok)
        })
        ws.end()
      })
      res.on('aborted', () => {
        console.warn('[更新] 连接被中途掐断')
        cleanupFile()
        finish(false)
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

/** 逐个候选通道试下载，成功返回落盘路径，失败带上最后一个原因 */
async function downloadFromMirrors(
  urls: string[],
  fileName: string
): Promise<{ path: string | null; error: string }> {
  if (!Array.isArray(urls) || !urls.length) return { path: null, error: '没有可用的下载地址' }
  const safeName = path.basename(fileName || 'update.exe').replace(/[\\/:*?"<>|]/g, '_')
  const dest = path.join(app.getPath('temp'), safeName)
  try {
    if (fs.existsSync(dest)) fs.unlinkSync(dest)
  } catch {
    /* ignore */
  }
  let lastErr = ''
  for (const target of urls) {
    console.log('[更新] 尝试下载通道:', target.slice(0, 90))
    try {
      const ok = await downloadOnce(target, dest, (p) => {
        mainWindow?.webContents.send('update-progress', {
          percent: p.percent,
          received: p.received,
          total: p.total
        })
      })
      if (ok) {
        const size = fs.statSync(dest).size
        console.log(`[更新] 下载完成 ${dest} (${(size / 1048576).toFixed(1)}MB)`)
        return { path: dest, error: '' }
      }
      lastErr = `通道无响应或中途断开：${new URL(target).host}`
    } catch (e) {
      lastErr = `通道出错：${(e as Error)?.message || ''}`
      console.warn('[更新] 该通道失败:', lastErr)
    }
  }
  console.warn('[更新] 所有通道均失败')
  return { path: null, error: lastErr || '所有下载通道均失败' }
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
    // 装半截包必然崩，动手前再校验一次
    if (!looksLikeExe(filePath)) {
      console.warn('[更新] 安装包不是有效 PE，拒绝执行')
      return false
    }

    // 关键：不能用 cmd /c start —— detached 会强制新建控制台，windowsHide 压不住，
    // 用户就会看到「黑窗口一闪」甚至以为崩溃。
    // 改成写一个临时 VBS，让 wscript.exe 等我们退出后再拉起安装包，全程无窗口。
    const vbs = path.join(app.getPath('temp'), 'diantai-run-setup.vbs')
    const body = [
      'Set sh = CreateObject("WScript.Shell")',
      'WScript.Sleep 2500',
      `sh.Run """${filePath.replace(/"/g, '""')}""", 1, False`
    ].join('\r\n')
    fs.writeFileSync(
      vbs,
      Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(body, 'utf16le')])
    )

    spawn('wscript.exe', [vbs], {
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
    }, 400)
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

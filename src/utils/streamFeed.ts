/**
 * 直链音频流的 MSE 兜底播放。
 *
 * 背景：新版 Chromium / WebView2 有一类「持续输出、没有结束标记」的 Icecast 流，
 * 在媒体加载阶段就卡死——readyState 永远是 0、progress 事件一直在发、currentTime
 * 一动不动，而且**不报 error**。同样的字节流改由 MSE 逐块喂进去就完全正常。
 *
 * 所以这里做兜底：原生 audio.src 迟迟拿不到音频数据时，改用 fetch + SourceBuffer
 * 把上游字节流推进去。fetch 需要跨域许可，被 CORS 挡住时返回 null，调用方沿用
 * 原来的原生播放逻辑（网页端、安卓端本来就正常，不受影响）。
 */

export interface StreamFeed {
  readonly active: boolean
  dispose: () => void
}

/** 缓冲蓄到这么多秒就暂停读取，避免长时间挂着把内存吃掉 */
const HIGH_WATER_SECONDS = 24
/** 已播放过的缓冲保留这么久，再往前的交给 SourceBuffer 回收 */
const KEEP_SECONDS = 45
/** 每隔这么多次 append 做一次回收，别每块都调 remove */
const GC_EVERY = 48

const sleep = (ms: number) => new Promise<void>(r => setTimeout(r, ms))

const pickMime = (contentType: string): string => {
  const t = (contentType || '').toLowerCase()
  if (t.includes('aac')) return 'audio/aac'
  if (t.includes('ogg')) return 'audio/ogg; codecs="opus"'
  return 'audio/mpeg'
}

export const attachStreamFeed = async (
  el: HTMLAudioElement,
  url: string,
  onFatal?: (reason: string) => void
): Promise<StreamFeed | null> => {
  if (typeof MediaSource === 'undefined' || !MediaSource.isTypeSupported) return null

  let resp: Response
  try {
    // 不带 credentials：电台流基本都是公有地址，带 cookie 反而容易触发预检失败
    resp = await fetch(url, { mode: 'cors', credentials: 'omit', cache: 'no-store' })
  } catch {
    return null
  }
  if (!resp.ok || !resp.body) {
    try {
      await resp.body?.cancel()
    } catch {
      /* 忽略 */
    }
    return null
  }

  const mime = pickMime(resp.headers.get('content-type') || '')
  if (!MediaSource.isTypeSupported(mime)) {
    try {
      await resp.body.cancel()
    } catch {
      /* 忽略 */
    }
    return null
  }

  const mediaSource = new MediaSource()
  const objUrl = URL.createObjectURL(mediaSource)
  let sourceBuffer: SourceBuffer | null = null
  let disposed = false
  let readerCancelled = false

  // MediaSource 必须先挂到 media 元素上才会触发 sourceopen，
  // 所以这里先接管 el.src，open 失败再交还给调用方回退。
  el.src = objUrl
  el.load()

  const opened = await new Promise<boolean>(resolve => {
    const timer = setTimeout(() => resolve(false), 5000)
    mediaSource.addEventListener(
      'sourceopen',
      () => {
        clearTimeout(timer)
        resolve(true)
      },
      { once: true }
    )
  })
  if (!opened || disposed) {
    URL.revokeObjectURL(objUrl)
    try {
      await resp.body.cancel()
    } catch {
      /* 忽略 */
    }
    return null
  }

  try {
    sourceBuffer = mediaSource.addSourceBuffer(mime)
  } catch {
    URL.revokeObjectURL(objUrl)
    try {
      await resp.body.cancel()
    } catch {
      /* 忽略 */
    }
    return null
  }

  const sb = sourceBuffer
  // 直播流长度未知，先声明成无穷大，否则 MSE 会以为已经放完
  try {
    mediaSource.duration = Infinity
  } catch {
    /* 个别内核不支持，忽略 */
  }

  const ahead = (): number => {
    try {
      if (!sb.buffered.length) return 0
      return sb.buffered.end(sb.buffered.length - 1) - el.currentTime
    } catch {
      return 0
    }
  }

  const appendChunk = (chunk: Uint8Array): Promise<boolean> =>
    new Promise<boolean>(resolve => {
      if (disposed || mediaSource.readyState === 'closed') return resolve(false)
      const cleanup = () => {
        sb.removeEventListener('updateend', onEnd)
        sb.removeEventListener('error', onError)
      }
      const onEnd = () => {
        cleanup()
        resolve(true)
      }
      const onError = () => {
        cleanup()
        resolve(false)
      }
      sb.addEventListener('updateend', onEnd, { once: true })
      sb.addEventListener('error', onError, { once: true })
      try {
        sb.appendBuffer(chunk)
      } catch {
        cleanup()
        resolve(false)
      }
    })

  const cut = () => {
    if (disposed || sb.updating || el.currentTime < KEEP_SECONDS + 10) return
    try {
      sb.remove(0, el.currentTime - KEEP_SECONDS)
    } catch {
      /* 回收失败不影响播放 */
    }
  }

  const dispose = () => {
    if (disposed) return
    disposed = true
    try {
      if (!readerCancelled) {
        readerCancelled = true
        void resp.body?.cancel()
      }
    } catch {
      /* 忽略 */
    }
    try {
      el.pause()
      URL.revokeObjectURL(objUrl)
      if (el.src === objUrl) {
        el.removeAttribute('src')
        el.load()
      }
    } catch {
      /* 忽略 */
    }
  }

  const handle: StreamFeed = {
    get active() {
      return !disposed
    },
    dispose
  }

  // 后台拉流：边读边喂，缓冲够了就歇一会儿，别把上游和内存都拉爆
  void (async () => {
    const reader = resp.body!.getReader()
    let appends = 0
    try {
      while (!disposed) {
        if (mediaSource.readyState === 'closed') break
        if (ahead() > HIGH_WATER_SECONDS) {
          await sleep(300)
          continue
        }
        const { done, value } = await reader.read()
        if (done) break
        if (!value || !value.byteLength) continue
        const ok = await appendChunk(value)
        if (!ok) {
          if (!disposed) onFatal?.('流数据无法解码')
          break
        }
        appends++
        if (appends % GC_EVERY === 0) cut()
      }
      if (!disposed && mediaSource.readyState === 'open' && !sb.updating) {
        try {
          mediaSource.endOfStream()
        } catch {
          /* 忽略 */
        }
      }
    } catch {
      if (!disposed) onFatal?.('流连接中断')
    } finally {
      readerCancelled = true
    }
  })()

  return handle
}

import { platform } from './platform'

export type ProbeStatus = 'ok' | 'dead'

// 12 秒：慢源（如澳门 CityFM 走 qtfm 节点）首包常超过 10 秒，卡太死会把能播的源误判成死的
const PROBE_TIMEOUT = 12000
const PROBE_CONCURRENCY = 6
const PROBE_LIMIT = 120
// 分批判定的粒度：一批全死时当误判处理
const PROBE_BATCH_SIZE = 4

/** https 页面里加载 http 流会被浏览器当混合内容直接拦掉，不必去试 */
function isBlockedMixedContent(url: string): boolean {
  if (typeof window === 'undefined') return false
  return window.location.protocol === 'https:' && url.toLowerCase().startsWith('http://')
}

function isHlsUrl(url: string): boolean {
  return /\.m3u8(\?|#|$)/i.test(url)
}

/**
 * HLS 播放列表探测：能取到 master 列表并解析出 #EXTM3U 就算可用。
 * 这里绝不能拿 <audio> 去试——浏览器内核根本不认 m3u8，必然回一个 error，
 * 会把能播的台整批误判成死的。
 */
export async function probeHlsUrl(url: string, timeout = PROBE_TIMEOUT): Promise<boolean> {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), timeout)
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      cache: 'no-store',
      headers: { Accept: 'application/vnd.apple.mpegurl, application/x-mpegURL, */*' }
    })
    if (!res.ok) return false
    const text = await res.text()
    return /#EXTM3U/i.test(text)
  } catch {
    return false
  } finally {
    clearTimeout(timer)
  }
}

/**
 * 用隐藏的 audio 元素探测一个地址能否真的出声。
 * 用媒体元素而不是 fetch，是因为 <audio> 不强制 CORS，能绕开绝大多数电台流
 * 不返回 Access-Control-Allow-Origin 的问题；拿到 metadata 即视为可用。
 */
export function probeAudioUrl(url: string, timeout = PROBE_TIMEOUT): Promise<boolean> {
  return new Promise(resolve => {
    if (!url || !url.trim()) {
      resolve(false)
      return
    }
    if (isBlockedMixedContent(url)) {
      resolve(false)
      return
    }
    // m3u8 走 fetch 判定，不能交给 <audio>
    if (isHlsUrl(url)) {
      void probeHlsUrl(url, timeout).then(resolve)
      return
    }

    const el = document.createElement('audio')
    el.preload = 'metadata'
    el.muted = true
    el.volume = 0
    el.setAttribute('x5-playsinline', '')
    // 必须挂进文档：部分内核对游离的媒体元素不做加载调度，事件永远不来，
    // 12 秒一到就判死——好台就是这么被误判收起来的。和播放器一样用屏幕外 1px。
    el.style.cssText =
      'position:fixed;left:-9999px;bottom:0;width:1px;height:1px;opacity:0.01;pointer-events:none;'
    try {
      document.body.appendChild(el)
    } catch {
      /* 文档还没 body 时忽略，退化成游离元素 */
    }

    let settled = false
    let timer: ReturnType<typeof setTimeout> | undefined

    const cleanup = () => {
      if (timer) clearTimeout(timer)
      try {
        el.pause()
        el.removeAttribute('src')
        el.load()
      } catch {
        /* 忽略释放时的异常 */
      }
      try {
        el.remove()
      } catch {
        /* 忽略移除异常 */
      }
    }

    const finish = (ok: boolean) => {
      if (settled) return
      settled = true
      cleanup()
      resolve(ok)
    }

    el.addEventListener('loadedmetadata', () => finish(true), { once: true })
    el.addEventListener('canplay', () => finish(true), { once: true })
    el.addEventListener('error', () => finish(false), { once: true })
    timer = setTimeout(() => finish(false), timeout)

    el.src = url
    el.load()
  })
}

/** 在一个电台的多个备用地址里，找出第一个实测可用的 */
export async function probeStationUrls(urls: string[], timeout = PROBE_TIMEOUT): Promise<string | null> {
  const list = Array.from(new Set(urls.filter(u => u && u.trim())))
  for (const url of list) {
    if (await probeAudioUrl(url, timeout)) return url
  }
  return null
}

/** 受并发限制的批量队列，避免同时开几十个连接把带宽和句柄打满 */
export async function probeQueue<T>(
  items: T[],
  worker: (item: T) => Promise<void>,
  concurrency = PROBE_CONCURRENCY
): Promise<void> {
  if (items.length === 0) return
  let cursor = 0
  const runners = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (cursor < items.length) {
      const item = items[cursor++]
      try {
        await worker(item)
      } catch {
        /* 单个失败不影响整批 */
      }
    }
  })
  await Promise.all(runners)
}

/**
 * 分批探测，并给「整批全死」加保护。
 * 网络一抖动，一批里的台会一起超时，这时候结果不可信——不能一次性把整页标成死台，
 * 更要命的是会让人误以为台数腰斩。所以某批全判死时按误判处理，不采信、不落状态，
 * 留到下一轮再摸。
 */
export async function probeInBatches<T>(
  items: T[],
  probeOne: (item: T) => Promise<string | null>,
  apply: (item: T, availableUrl: string | null, trusted: boolean) => void,
  batchSize = PROBE_BATCH_SIZE
): Promise<void> {
  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize)
    const results: { item: T; url: string | null }[] = []
    await probeQueue(batch, async item => {
      results.push({ item, url: await probeOne(item) })
    })
    const allDead = results.length > 0 && results.every(r => !r.url)
    for (const r of results) apply(r.item, r.url, !allDead)
  }
}

export const probeConfig = {
  timeout: PROBE_TIMEOUT,
  concurrency: PROBE_CONCURRENCY,
  limit: PROBE_LIMIT,
  batchSize: PROBE_BATCH_SIZE,
  /** web 端才有混合内容限制 */
  webOnly: platform.isWeb()
}

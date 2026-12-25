import { platform } from './platform'

export type ProbeStatus = 'ok' | 'dead'

const PROBE_TIMEOUT = 4500
const PROBE_CONCURRENCY = 8
const PROBE_LIMIT = 80

/** https 页面里加载 http 流会被浏览器当混合内容直接拦掉，不必去试 */
function isBlockedMixedContent(url: string): boolean {
  if (typeof window === 'undefined') return false
  return window.location.protocol === 'https:' && url.toLowerCase().startsWith('http://')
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

    const el = document.createElement('audio')
    el.preload = 'metadata'
    el.muted = true
    el.volume = 0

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

export const probeConfig = {
  timeout: PROBE_TIMEOUT,
  concurrency: PROBE_CONCURRENCY,
  limit: PROBE_LIMIT,
  /** web 端才有混合内容限制 */
  webOnly: platform.isWeb()
}

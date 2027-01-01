// src/utils/hlsEngine.ts
// m3u8 直播流的播放引擎。
// 浏览器内核（Chrome / Edge / Electron / 安卓 WebView）原生不认 HLS，
// 直接 audio.src = xxx.m3u8 只会拿到一个 SRC_NOT_SUPPORTED 错误，这就是「点了没反应」的根源。
// 这里用 hls.js 把 m3u8 拆成分片、走 MSE 喂给 audio 元素。
import Hls from 'hls.js'

/** 判断一个地址是不是 HLS 播放列表 */
export const isHlsUrl = (url: string): boolean => /\.m3u8(\?|#|$)/i.test(url || '')

/** 当前环境能否用 MSE 播 HLS；iOS Safari 不支持 MSE，但它原生就能播 m3u8 */
export const canUseHls = (): boolean => {
  try {
    return Hls.isSupported()
  } catch {
    return false
  }
}

export interface HlsHooks {
  /** 播放列表解析完成、可以起播了 */
  onReady?: () => void
  /** 不可恢复的错误（网络或解码），调用方应切换备用源 */
  onFatal?: (detail: string) => void
}

let instance: Hls | null = null

/**
 * 把 HLS 流接到 audio 元素上。
 * @returns true 表示已由 hls.js 接管（调用方不要再给 audio.src 赋值）
 *          false 表示环境不支持，调用方需退回 audio.src 直连
 */
export function attachHls(audioEl: HTMLAudioElement, url: string, hooks: HlsHooks = {}): boolean {
  if (!canUseHls()) return false

  detachHls()

  const hls = new Hls({
    // 起播速度与抗抖动的平衡点：
    // liveSyncDurationCount 决定「离直播边缘几个分片开始播」——之前设 3，每片 6~10 秒，
    // 换台就得先下满 3 片才出声，这就是「点台等半天」。降到 2 明显更快，同时仍留一片余量。
    liveSyncDurationCount: 2,
    maxLiveSyncPlaybackRate: 1.5,
    // 缓冲给厚一点：全球台多在国外机房，带宽抖动比国内狠，
    // 之前 20/60 秒的池子偶发见底，表现就是播着播着「咕」一下补缓冲。
    maxBufferLength: 25,
    maxMaxBufferLength: 75,
    manifestLoadingTimeOut: 10000,
    manifestLoadingMaxRetry: 4,
    fragLoadingTimeOut: 15000,
    fragLoadingMaxRetry: 6,
    enableWorker: true,
    lowLatencyMode: false,
    // 先按 1Mbps 估带宽直接选个像样的码率起播，
    // 不要一上来先跑带宽测试、再从最低码率慢慢爬（那是第二次「等半天」的来源）
    abrEwmaDefaultEstimate: 1000000,
    testBandwidth: false,
    startFragPrefetch: true,
    maxStarvationDelay: 4,
    maxLoadingDelay: 4,
    // 手机后台/锁屏时内存吃紧，MSE 的 SourceBuffer 会被系统回收导致静默停播。
    // 关掉回看缓冲、限制总缓冲体积，能明显少掉这类「锁屏一会儿就没声」的情况。
    backBufferLength: 0,
    maxBufferSize: 16 * 1000 * 1000
  })

  hls.on(Hls.Events.MANIFEST_PARSED, () => {
    hooks.onReady?.()
  })

  // 国内不少台（尤其央广 satellitepull）的 master 会下发带 wsSession 的签名子地址，
  // 签名会过期，表现为清单/分片 403。遇到就别急着换台，先重新拉一次 master 换新签名。
  let reloadCount = 0
  const MAX_RELOAD = 3

  hls.on(Hls.Events.ERROR, (_event, data) => {
    if (!data) return
    const detail = `${data.type}:${data.details}`
    const isNetError = data.type === Hls.ErrorTypes.NETWORK_ERROR
    const retriable = isNetError && /manifestLoad|levelLoad|fragLoad|manifestParsing/i.test(String(data.details || ''))

    if (retriable && reloadCount < MAX_RELOAD) {
      reloadCount++
      console.warn(`HLS 网络/签名异常（${data.details}），第 ${reloadCount} 次重新拉清单`)
      setTimeout(() => {
        try {
          hls.loadSource(url)
        } catch {
          hooks.onFatal?.(detail)
        }
      }, 800)
      return
    }

    if (!data.fatal) return
    hooks.onFatal?.(detail)
  })

  hls.attachMedia(audioEl)
  hls.on(Hls.Events.MEDIA_ATTACHED, () => {
    hls.loadSource(url)
  })

  instance = hls
  return true
}

/** 释放当前 HLS 实例（切台、停止、组件卸载时都要调，否则分片请求会一直挂着） */
export function detachHls(): void {
  if (!instance) return
  try {
    instance.destroy()
  } catch {
    /* 销毁失败不影响后续播放 */
  }
  instance = null
}

export function hasActiveHls(): boolean {
  return instance !== null
}

/**
 * 手机从锁屏/后台回到前台时调用。
 * 页面被系统冷冻期间 hls.js 拉不到分片、SourceBuffer 里的数据也过期了，
 * 表现就是「回到前台还在播但其实已经断流」。这里主动续拉一次，必要时重载清单。
 */
export function resumeHls(): void {
  if (!instance) return
  try {
    instance.startLoad()
  } catch {
    /* 实例可能已被销毁，忽略 */
  }
}

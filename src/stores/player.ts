import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { RadioStation } from '@/types/radio'
import { useFavoritesStore } from './favorites'
import { useHistoryStore } from './history'
import { useToastStore } from './toast'
import { useSettingsStore } from './settings'
import { radioAPI } from '@/services/radioApi'
import { useRadioStore } from './radio'
import { attachHls, detachHls, resumeHls, hasActiveHls, isHlsUrl, canUseHls } from '@/utils/hlsEngine'
import { attachStreamFeed, type StreamFeed } from '@/utils/streamFeed'

// 屏幕唤醒锁的最小结构。不直接引 WakeLockSentinel，老版本 TS lib 里没有这个定义。
interface WakeLockLike {
  release?: () => Promise<void>
  addEventListener?: (type: string, listener: () => void) => void
}

export const usePlayerStore = defineStore('player', () => {
  const favoritesStore = useFavoritesStore()
  const historyStore = useHistoryStore()
  const toastStore = useToastStore()
  const settingsStore = useSettingsStore()
  const radioStore = useRadioStore()

  const audio = ref<HTMLAudioElement | null>(null)
  const currentStation = ref<RadioStation | null>(null)
  const currentUrlIndex = ref(0)
  const isPlaying = ref(false)
  const isLoading = ref(false)
  const error = ref<string | null>(null)
  const currentTime = ref(0)
  const duration = ref(0)
  const volume = ref(settingsStore.volume)
  const isMuted = ref(false)
  const isBuffering = ref(false)

  let playPromise: Promise<void> | null = null
  // 卡顿重载的节流时间戳，避免对问题源反复 load
  let lastStallReloadAt = 0
  // 用户意图：他到底想不想听。真实播放状态可能被系统暂停，
  // 单看 audio.paused 分不清「用户按了暂停」和「锁屏被系统掐了」，所以单独记一份。
  let desiredPlaying = false
  let wakeLock: WakeLockLike | null = null
  let lifecycleBound = false
  let lastResumeAttemptAt = 0
  // 起播超时后已经原地重连过的台，成功起播后会清掉，保证下次还能再给一次机会
  const startRetried = new Set<string>()
  // 直连流卡在内核加载阶段时启用的 MSE 喂流句柄（见 utils/streamFeed.ts）
  let activeFeed: StreamFeed | null = null

  const detachFeed = () => {
    if (activeFeed) {
      try {
        activeFeed.dispose()
      } catch {
        /* 忽略 */
      }
      activeFeed = null
    }
  }

  const sleepTimer = ref<number | null>(null)
  const sleepTimerRemaining = ref(0)
  const sleepTimerInterval = ref<NodeJS.Timeout | null>(null)

  const isFavorite = computed(() => {
    if (!currentStation.value) return false
    return favoritesStore.isFavorite(currentStation.value.stationuuid)
  })

  const progress = computed(() => {
    if (duration.value === 0) return 0
    return (currentTime.value / duration.value) * 100
  })

  const formatTime = (seconds: number): string => {
    if (!seconds || isNaN(seconds)) return '00:00'
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  }

  // 切到下一个备用地址；一个都不剩时只做临时标记，不把台从列表里删掉。
  // m3u8 走 hls.js，直连流（mp3/aac）直接给 audio.src。
  const switchToNextSourceOrFail = (station: RadioStation): void => {
    const el = audio.value
    if (!el) return
    const urls = station.allUrls || [station.url]
    while (currentUrlIndex.value < urls.length - 1) {
      currentUrlIndex.value++
      const nextUrl = urls[currentUrlIndex.value]
      if (!nextUrl) continue
      detachHls()
      detachFeed()
      if (isHlsUrl(nextUrl) && attachHls(el, nextUrl, {
        onReady: () => { el.play().catch(() => {}) },
        onFatal: detail => {
          console.warn('HLS 致命错误:', detail)
          switchToNextSourceOrFail(station)
        }
      })) return
      el.src = nextUrl
      el.load()
      el.play().catch(() => {})
      return
    }
    console.warn('所有备用源均失败，标记为临时不可用:', station.name)
    radioStore.markInvalid(station)
    toastStore.showError('这个台当前连不上，已标记，稍后可重试')
    stopStation()
  }

  // 锁屏/后台被系统掐掉的声音，回到前台或媒体键唤醒时补一次。
  // 只在「确实想播」且「实际停了」时动手，避免和用户操作打架。
  const trySilentResume = (): void => {
    const el = audio.value
    if (!el || !desiredPlaying || !el.paused) return
    const now = Date.now()
    if (now - lastResumeAttemptAt < 3000) return
    lastResumeAttemptAt = now
    el.play().catch(() => {
      /* 没有用户手势时浏览器会拒，静默失败等下一次机会 */
    })
  }

  const requestWakeLock = async (): Promise<void> => {
    if (wakeLock) return
    const api = (navigator as unknown as {
      wakeLock?: { request?: (type: string) => Promise<WakeLockLike> }
    }).wakeLock
    if (!api?.request) return
    try {
      wakeLock = await api.request('screen')
      wakeLock.addEventListener?.('release', () => {
        wakeLock = null
      })
    } catch {
      /* 不支持、低电量模式、页面不可见时会拒绝，忽略即可 */
    }
  }

  const releaseWakeLock = (): void => {
    try {
      wakeLock?.release?.()
    } catch {
      /* 忽略 */
    }
    wakeLock = null
  }

  // 从后台/锁屏回来的统一补救：续拉 HLS 分片，必要时重新起播
  const handleForeground = (): void => {
    resumeHls()
    trySilentResume()
  }

  const bindLifecycle = (): void => {
    if (lifecycleBound) return
    lifecycleBound = true

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        if (desiredPlaying) void requestWakeLock()
        handleForeground()
      } else {
        // 锁屏瞬间就放锁，别和系统抢
        releaseWakeLock()
      }
    })

    // bfcache 恢复（安卓返回键、iOS 侧滑返回）
    window.addEventListener('pageshow', () => handleForeground())
    // Page Lifecycle：被系统冷冻后解冻
    document.addEventListener('resume', () => handleForeground())
    // 断网重连——直播断流十有八九是网络先断
    window.addEventListener('online', () => handleForeground())
    // 部分浏览器只在窗口重新获得焦点时才真正唤醒页面
    window.addEventListener('focus', () => {
      if (desiredPlaying) handleForeground()
    })
  }

  const initAudio = () => {
    if (!audio.value) {
      bindLifecycle()
      // 关键改动：媒体元素必须真的挂在文档里。
      // 游离的 new Audio() 在安卓各内核（尤其国产浏览器）里进后台会被当成
      // 「无主媒体」直接挂起，这正是手机锁屏就停播的主因。
      const el = document.createElement('audio')
      el.id = 'diantai-audio'
      el.preload = 'auto'
      el.setAttribute('playsinline', '')
      el.setAttribute('webkit-playsinline', '')
      el.setAttribute('x5-playsinline', '')
      // 不能用 display:none——部分内核对不可见媒体做降级处理，
      // 挪到屏幕外保持 1px 可见更稳。
      el.style.cssText =
        'position:fixed;left:-9999px;bottom:0;width:1px;height:1px;opacity:0.01;pointer-events:none;'
      document.body.appendChild(el)
      audio.value = el
      el.volume = volume.value

      // 不要设置 crossOrigin：绝大多数电台流不返回 Access-Control-Allow-Origin，
      // 一旦设成 'anonymous'，浏览器会直接拒绝加载该音频，表现就是「点了没反应」。

      audio.value.addEventListener('play', () => {
        isPlaying.value = true
        isLoading.value = false
        isBuffering.value = false
        // 播放期间申请屏幕唤醒锁，避免页面被系统判定空闲而冻结（听长节目时尤其明显）
        void requestWakeLock()
        if ('mediaSession' in navigator) {
          try {
            navigator.mediaSession.playbackState = 'playing'
          } catch {}
        }
        if (currentStation.value) {
          historyStore.addToHistory(currentStation.value)
        }
      })

      audio.value.addEventListener('pause', () => {
        isPlaying.value = false
        releaseWakeLock()
        if ('mediaSession' in navigator) {
          try {
            navigator.mediaSession.playbackState = 'paused'
          } catch {}
        }
        // 注意：锁屏被系统掐断也会走到这里，此时 desiredPlaying 仍为 true。
        // 不在 pause 里清意图，留给 visibilitychange / pageshow 去补起播。
      })

      // 缓冲看门狗：waiting 后 10 秒还没恢复，说明这条流多半已经断了，重连一次
      let bufferGuard: ReturnType<typeof setTimeout> | null = null
      const clearBufferGuard = () => {
        if (bufferGuard) {
          clearTimeout(bufferGuard)
          bufferGuard = null
        }
      }

      audio.value.addEventListener('waiting', () => {
        isBuffering.value = true
        clearBufferGuard()
        bufferGuard = setTimeout(() => {
          bufferGuard = null
          const el = audio.value
          if (!el || !currentStation.value || !desiredPlaying || !isBuffering.value) return
          console.warn('缓冲超过 10 秒仍未恢复，重连当前流')
          if (hasActiveHls()) {
            resumeHls()
          } else {
            el.load()
          }
          el.play().catch(() => {})
        }, 10000)
      })

      // 直播流卡住时浏览器不会触发 error，只会静默停止推进。
      // 带 8 秒节流，避免源本身有问题时无限重载。
      audio.value.addEventListener('stalled', () => {
        const el = audio.value
        if (!el || !currentStation.value) return
        const now = Date.now()
        if (now - lastStallReloadAt < 8000) return
        lastStallReloadAt = now
        console.warn('音频加载停滞，尝试恢复')
        if (hasActiveHls()) {
          resumeHls()
          if (desiredPlaying) el.play().catch(() => {})
          return
        }
        if (desiredPlaying) el.play().catch(() => {})
        // 手上还有没播完的缓冲就别 load()——那会把已缓存的音频整段丢掉，从头再等一遍
        const b = el.buffered
        const ahead = b.length > 0 ? b.end(b.length - 1) - el.currentTime : 0
        if (ahead < 0.5) el.load()
      })

      audio.value.addEventListener('canplay', () => {
        isBuffering.value = false
        clearBufferGuard()
        // 这台已经真的起来了，把「重连机会」还回去
        if (currentStation.value) startRetried.delete(currentStation.value.stationuuid)
      })

      audio.value.addEventListener('ended', () => {
        isPlaying.value = false
      })

      audio.value.addEventListener('timeupdate', () => {
        currentTime.value = audio.value?.currentTime || 0
        // MSE 喂流的直播流 duration 是 Infinity，别让它漏到 UI 上
        const d = audio.value?.duration
        duration.value = typeof d === 'number' && Number.isFinite(d) ? d : 0
      })

      audio.value.addEventListener('loadedmetadata', () => {
        const d = audio.value?.duration
        duration.value = typeof d === 'number' && Number.isFinite(d) ? d : 0
      })

      // 错误处理：尝试切换备用源
      audio.value.addEventListener('error', (e) => {
        if (!audio.value?.src || audio.value?.src === '') return
        const mediaError = (e.target as HTMLAudioElement).error
        if (mediaError && currentStation.value) {
          const station = currentStation.value
          // 只对网络错误、不支持的格式、解码错误进行重试
          if (mediaError.code === MediaError.MEDIA_ERR_NETWORK ||
              mediaError.code === MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED ||
              mediaError.code === MediaError.MEDIA_ERR_DECODE) {
            console.warn(`播放失败 (${mediaError.code})，尝试备用源`)
            switchToNextSourceOrFail(station)
          } else {
            // 其他错误仅记录
            let msg = '播放失败'
            switch (mediaError.code) {
              case MediaError.MEDIA_ERR_ABORTED:
                msg = '播放被中止'
                break
              default:
                msg = `播放错误 (${mediaError.code})`
            }
            error.value = msg
            isPlaying.value = false
            isLoading.value = false
            isBuffering.value = false
            if (import.meta.env.DEV) {
              toastStore.showError(msg)
            }
            console.warn('播放错误:', msg)
          }
        }
      })

      // 播放心跳在主 audio 元素建好之后常驻，负责揪出「静默断流」
      startHeartbeat()
    }
  }

  // 播放心跳：直播直链中途断流时，浏览器往往一个事件都不发——
  // paused 仍为 false、currentTime 卡住、readyState 掉回 0，既不报错也不再推进。
  // 只靠 waiting / stalled 就会永远静默（用户听到的就是「放着放着没声了」）。
  // 这里主动盯 currentTime：连续 8 秒不动就原地重连，连续两次救不回来就换备用源。
  const HEARTBEAT_TICK_MS = 2000
  const HEARTBEAT_STUCK_TICKS = 4
  const HEARTBEAT_MAX_RESUME = 2

  let heartbeatTimer: ReturnType<typeof setInterval> | null = null
  let heartbeatCt = -1
  let heartbeatStation = ''
  let heartbeatStuck = 0
  let heartbeatResume = 0

  const stopHeartbeat = (): void => {
    if (heartbeatTimer) {
      clearInterval(heartbeatTimer)
      heartbeatTimer = null
    }
    heartbeatCt = -1
    heartbeatStuck = 0
    heartbeatResume = 0
    heartbeatStation = ''
  }

  const startHeartbeat = (): void => {
    stopHeartbeat()
    heartbeatTimer = setInterval(() => {
      const el = audio.value
      const station = currentStation.value
      // 没台、手动暂停时不管
      if (!el || !station || !desiredPlaying || el.paused) {
        heartbeatCt = -1
        heartbeatStuck = 0
        return
      }
      // 换台了，重新开始计数，别拿上一个台的时间戳比
      if (station.stationuuid !== heartbeatStation) {
        heartbeatStation = station.stationuuid
        heartbeatCt = -1
        heartbeatStuck = 0
        heartbeatResume = 0
        return
      }
      const ct = el.currentTime
      if (heartbeatCt < 0 || ct > heartbeatCt + 0.05) {
        heartbeatCt = ct
        heartbeatStuck = 0
        heartbeatResume = 0
        return
      }
      heartbeatCt = ct
      heartbeatStuck++
      // 已攒到可播数据（rs>=3）却仍不推进，多半是解码/输出卡住，给 12 秒观察；
      // 连数据都没有（rs<=2）就是断了，8 秒就救
      const need = el.readyState >= 3 ? HEARTBEAT_STUCK_TICKS + 2 : HEARTBEAT_STUCK_TICKS
      if (heartbeatStuck < need) return
      heartbeatStuck = 0
      if (heartbeatResume >= HEARTBEAT_MAX_RESUME) {
        heartbeatResume = 0
        console.warn('连续重连仍无声，切换备用源')
        switchToNextSourceOrFail(station)
        return
      }
      heartbeatResume++
      console.warn(
        `播放停滞 ${(HEARTBEAT_TICK_MS * HEARTBEAT_STUCK_TICKS) / 1000}s，第 ${heartbeatResume} 次原地重连`
      )
      if (hasActiveHls()) {
        resumeHls()
        el.play().catch(() => {})
        return
      }
      el.load()
      el.play().catch(() => {})
    }, HEARTBEAT_TICK_MS)
  }

  // 直播流「连上了但缓冲还没攒够」时直接 play()，浏览器会立刻进入 waiting，
  // 表现就是播一秒停三秒。先等 canplay / 有可用缓冲再起播，一次喂饱。
  // 超时从 6s 收到 3.2s，再收到 800ms：直播流一旦有首帧就能出声，
  // 干等 canplay 反而让「点台到出声」多耗两三秒，那正是用户说的「加载慢」。
  const waitForReady = (el: HTMLAudioElement, timeout = 800): Promise<void> =>
    new Promise<void>(resolve => {
      if (el.readyState >= 3) return resolve()
      let done = false
      const finish = () => {
        if (done) return
        done = true
        clearTimeout(timer)
        el.removeEventListener('canplay', finish)
        el.removeEventListener('loadeddata', finish)
        resolve()
      }
      const timer = setTimeout(finish, timeout)
      el.addEventListener('canplay', finish)
      el.addEventListener('loadeddata', finish)
    })

  // 直播流的首次 play() 常因流未就绪直接失败，做退避重试，最多 2 次
  const PLAY_TIMEOUT = 6000
  // 直连流的原生加载探测窗口：这段时间内连元数据都没拿到，
  // 就认定内核的流式加载卡住了，改用 MSE 喂流（见 utils/streamFeed.ts）
  const FEED_FALLBACK_MS = 2000
  // 起播看门狗：连上了却一直不出数据（Icecast 抽风、TLS 卡住、源站限流）
  // 时 Chromium 既不报 error 也不让 play() 失败，UI 会永远停在「正在收听」。
  const START_WATCHDOG_MS = 10000

  const armStartWatchdog = (station: RadioStation, url: string, el: HTMLAudioElement): void => {
    const sid = station.stationuuid
    window.setTimeout(() => {
      if (!desiredPlaying) return
      if (currentStation.value?.stationuuid !== sid) return
      if (el.readyState >= 1) return
      const urls = station.allUrls || [station.url]
      const isLastSource = currentUrlIndex.value >= urls.length - 1
      if (isLastSource && !startRetried.has(sid)) {
        startRetried.add(sid)
        console.warn(`${START_WATCHDOG_MS / 1000} 秒无数据，先原地重连一次:`, url)
        try {
          el.load()
        } catch {
          /* 忽略 */
        }
        const again = el.play()
        again?.catch(() => {
          /* 重连失败交给下一轮看门狗 */
        })
        armStartWatchdog(station, url, el)
        return
      }
      console.warn(`重连后仍无音频数据，判定该源不可用:`, url)
      switchToNextSourceOrFail(station)
    }, START_WATCHDOG_MS)
  }

  // 悬停预热：鼠标停在卡片上就把 TCP/TLS 握起来、让源站开始推数据，
  // 点下去省掉握手那 1~2 秒。同一地址 30 秒内只做一次，别去骚扰源站。
  const warmedAt = new Map<string, number>()
  const WARM_TTL = 30000
  let warmPool: HTMLAudioElement[] = []

  const warmUpStation = (station: RadioStation): void => {
    try {
      const url = (station.allUrls && station.allUrls[0]) || station.url
      if (!url) return
      // HLS 预热得整套 hls.js 起来，代价太大，跳过
      if (isHlsUrl(url)) return
      const now = Date.now()
      const last = warmedAt.get(url)
      if (last && now - last < WARM_TTL) return
      warmedAt.set(url, now)

      const el = document.createElement('audio')
      el.preload = 'auto'
      el.muted = true
      el.style.cssText =
        'position:fixed;left:-9999px;bottom:0;width:1px;height:1px;opacity:0.01;pointer-events:none;'
      el.src = url
      document.body.appendChild(el)
      el.load()
      warmPool.push(el)

      const drop = (target: HTMLAudioElement) => {
        try {
          target.pause()
          target.removeAttribute('src')
          target.load()
          target.remove()
        } catch {
          /* 已经被回收时忽略 */
        }
        warmPool = warmPool.filter(x => x !== target)
      }

      // 拉 6 秒就够建连并让源站爽快给首包，之后清掉不占内存
      window.setTimeout(() => drop(el), 6000)
      // 池子最多留 3 个，超了先丢最老的
      while (warmPool.length > 3) {
        const oldest = warmPool[0]
        if (oldest) drop(oldest)
        else break
      }
    } catch {
      /* 预热失败不影响正常播放 */
    }
  }

  const playStation = async (station: RadioStation, retryCount = 0): Promise<void> => {
    const MAX_PLAY_RETRIES = 2
    if (!audio.value) initAudio()

    try {
      error.value = null
      isLoading.value = true
      isBuffering.value = false
      // 重置索引
      currentUrlIndex.value = 0

      if (currentStation.value?.stationuuid === station.stationuuid && isPlaying.value) {
        pauseStation()
        isLoading.value = false
        return
      }

      if (audio.value && !audio.value.paused) {
        audio.value.pause()
        if (playPromise) {
          await playPromise.catch(() => {})
          playPromise = null
        }
      }

      currentStation.value = station
      desiredPlaying = true
      const urls = station.allUrls || [station.url]
      const firstUrl = urls[0]
      if (!firstUrl) {
        throw new Error('无可用流地址')
      }

      if (!audio.value) {
        throw new Error('播放器未初始化')
      }
      const audioEl = audio.value
      audioEl.volume = volume.value
      audioEl.muted = isMuted.value
      detachHls()
      detachFeed()

      // m3u8（HLS）必须交给 hls.js，浏览器内核自己放不了；直连流仍走 audio.src
      if (isHlsUrl(firstUrl) && attachHls(audioEl, firstUrl, {
        onReady: () => {
          audioEl.play().catch(err => {
            if (err && err.name === 'NotAllowedError') {
              toastStore.showError('浏览器拦截了自动播放，请再点一次')
            }
          })
        },
        onFatal: detail => {
          console.warn('HLS 致命错误，尝试下一个源:', detail)
          switchToNextSourceOrFail(station)
        }
      })) {
        // 已由 hls.js 接管，起播在 MANIFEST_PARSED 回调里
      } else {
        audioEl.src = firstUrl
        audioEl.load()
        // 有些内核会把「持续输出、没有结束标记」的直播流卡死在加载阶段：
        // readyState 永远 0、不报错也不出声。给它 2.6 秒，还拿不到任何音频数据
        // 就改用 MSE 逐块喂（utils/streamFeed.ts）。能正常起播的源几十毫秒就
        // 到位，完全不受影响；CORS 不允许 fetch 时自动退回原生逻辑。
        const nativeGotData = await new Promise<boolean>(resolve => {
          // load() 之后 readyState 未必立刻归零，光看 readyState 会把上一台的旧状态
          // 误判成「已经拿到数据」。必须确认数据来自当前这条流。
          const gotRealData = () => audioEl.readyState >= 1
          let done = false
          const finish = (ok: boolean) => {
            if (done) return
            done = true
            window.clearTimeout(timer)
            window.clearInterval(poll)
            audioEl.removeEventListener('loadeddata', onData)
            audioEl.removeEventListener('canplay', onData)
            resolve(ok)
          }
          const onData = () => {
            if (gotRealData()) finish(true)
          }
          const timer = window.setTimeout(() => finish(gotRealData()), FEED_FALLBACK_MS)
          const poll = window.setInterval(() => {
            if (gotRealData()) finish(true)
          }, 120)
          audioEl.addEventListener('loadeddata', onData)
          audioEl.addEventListener('canplay', onData)
        })
        if (!nativeGotData) {
          const feed = await attachStreamFeed(audioEl, firstUrl, reason => {
            console.warn('MSE 喂流中断:', reason)
            detachFeed()
            switchToNextSourceOrFail(station)
          })
          if (feed) {
            activeFeed = feed
            console.log('[播放] 内核直连拿不到数据，改走 MSE 喂流:', firstUrl)
          } else {
            // 兜不住（跨域被拒等）就按老路子再给原生一次机会
            audioEl.src = firstUrl
            audioEl.load()
          }
        }
        await waitForReady(audioEl)
        // 直连流在「连上了不出数据」时 play() 既不 resolve 也不 reject，
        // 裸 await 会把整个 playStation 挂死（isLoading 永远收不掉）。
        // 给它一个上限，超时按失败处理，后面会走重试 / 换源。
        const p = audioEl.play()
        p.catch(() => {
          /* 超时后这个 promise 可能才 reject，先把尾巴吃掉别抛 unhandled */
        })
        playPromise = p
        await Promise.race([
          p,
          new Promise<void>((_, reject) =>
            window.setTimeout(() => reject(new Error('起播超时')), PLAY_TIMEOUT)
          )
        ])
        armStartWatchdog(station, firstUrl, audioEl)
      }

      radioAPI.recordClick(station.stationuuid).catch(() => {})

      setupMediaSession(station)

      toastStore.showSuccess(`正在播放: ${station.name}`)
    } catch (err) {
      if (err instanceof Error) {
        if (err.name === 'AbortError' || err.name === 'NotAllowedError') {
          console.warn('播放被中断:', err.message)
          return
        }
        // 流未就绪 / 网络抖动：退避后重试，不要直接判死
        if (retryCount < MAX_PLAY_RETRIES) {
          console.warn(`播放失败，第 ${retryCount + 1} 次重试:`, err.message)
          await new Promise(resolve => setTimeout(resolve, 800 * (retryCount + 1)))
          return playStation(station, retryCount + 1)
        }
        const msg = err.message || '播放失败，请重试'
        error.value = msg
        if (import.meta.env.DEV) {
          toastStore.showError(msg)
        }
        console.error('播放错误:', err)
      }
    } finally {
      isLoading.value = false
      playPromise = null
    }
  }

  const pauseStation = () => {
    desiredPlaying = false
    if (audio.value) {
      audio.value.pause()
      if (playPromise) {
        playPromise.catch(() => {})
        playPromise = null
      }
    }
  }

  const resumeStation = async () => {
    if (audio.value && currentStation.value) {
      desiredPlaying = true
      try {
        playPromise = audio.value.play()
        await playPromise
      } catch (err) {
        console.error('恢复播放失败:', err)
        toastStore.showError('恢复播放失败')
      } finally {
        playPromise = null
      }
    }
  }

  const togglePlayback = async () => {
    if (isPlaying.value) {
      pauseStation()
    } else {
      await resumeStation()
    }
  }

  const stopStation = () => {
    desiredPlaying = false
    releaseWakeLock()
    detachHls()
    detachFeed()
    if (audio.value) {
      audio.value.pause()
      audio.value.currentTime = 0
      audio.value.src = ''
      if (playPromise) {
        playPromise.catch(() => {})
        playPromise = null
      }
    }
    isPlaying.value = false
    currentStation.value = null
    error.value = null
    isBuffering.value = false
    currentUrlIndex.value = 0
  }

  // 安卓锁屏 / 通知栏 / 蓝牙耳机上的媒体控制
  function setupMediaSession(station: RadioStation) {
    if (!('mediaSession' in navigator)) return
    try {
      // 有封面时锁屏和通知栏会显示台标；没有也不影响播放。
      // 缺 artwork 的部分 ROM 会把媒体通知降级，进而更容易被后台清理，能带就带上。
      const artwork = station.favicon
        ? [{ src: station.favicon }]
        : []
      navigator.mediaSession.metadata = new MediaMetadata({
        title: station.name,
        artist: station.country || '全球电台',
        album: '全球电台',
        artwork
      })
    } catch (e) {
      console.warn('MediaSession metadata 设置失败:', e)
    }

    const bind = (action: MediaSessionAction, handler: MediaSessionActionHandler) => {
      try {
        navigator.mediaSession.setActionHandler(action, handler)
      } catch {
        /* 浏览器不认识某个动作时直接跳过，不要影响其它动作的绑定 */
      }
    }

    bind('play', () => {
      desiredPlaying = true
      void resumeStation()
    })
    bind('pause', () => pauseStation())
    bind('stop', () => stopStation())
    // 直播没有进度条，但把这两个动作占住，通知栏控件不会被系统判成「不可控媒体」
    bind('seekbackward', () => {})
    bind('seekforward', () => {})

    try {
      navigator.mediaSession.playbackState = 'playing'
    } catch {
      /* 忽略 */
    }
  }

  const setVolume = (value: number) => {
    volume.value = Math.max(0, Math.min(1, value))
    if (audio.value) audio.value.volume = volume.value
    settingsStore.setVolume(volume.value)
  }

  const toggleMute = () => {
    isMuted.value = !isMuted.value
    if (audio.value) audio.value.muted = isMuted.value
    settingsStore.setMuted(isMuted.value)
  }

  const seek = (time: number) => {
    if (audio.value && duration.value > 0) {
      audio.value.currentTime = Math.max(0, Math.min(duration.value, time))
    }
  }

  const setSleepTimer = (minutes: number) => {
    clearSleepTimer()
    sleepTimer.value = minutes
    sleepTimerRemaining.value = minutes
    sleepTimerInterval.value = setInterval(() => {
      sleepTimerRemaining.value--
      if (sleepTimerRemaining.value <= 0) {
        clearSleepTimer()
        stopStation()
        toastStore.showInfo('⏰ 定时已到，播放已停止')
      }
    }, 60000)
    toastStore.showSuccess(`⏰ ${minutes}分钟后停止播放`)
  }

  const clearSleepTimer = () => {
    if (sleepTimerInterval.value) {
      clearInterval(sleepTimerInterval.value)
      sleepTimerInterval.value = null
    }
    sleepTimer.value = null
    sleepTimerRemaining.value = 0
  }

  return {
    audio,
    currentStation,
    isPlaying,
    isLoading,
    error,
    currentTime,
    duration,
    volume,
    isMuted,
    isBuffering,
    sleepTimer,
    sleepTimerRemaining,
    isFavorite,
    progress,
    initAudio,
    warmUpStation,
    playStation,
    pauseStation,
    resumeStation,
    togglePlayback,
    stopStation,
    setVolume,
    toggleMute,
    seek,
    setSleepTimer,
    clearSleepTimer,
    formatTime
  }
})

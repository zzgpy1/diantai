import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { RadioStation } from '@/types/radio'
import { useFavoritesStore } from './favorites'
import { useHistoryStore } from './history'
import { useToastStore } from './toast'
import { useSettingsStore } from './settings'
import { radioAPI } from '@/services/radioApi'
import { useRadioStore } from './radio'
import { attachHls, detachHls, isHlsUrl, canUseHls } from '@/utils/hlsEngine'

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

  const initAudio = () => {
    if (!audio.value) {
      audio.value = new Audio()
      audio.value.preload = 'metadata'
      audio.value.volume = volume.value
      // 不要设置 crossOrigin：绝大多数电台流不返回 Access-Control-Allow-Origin，
      // 一旦设成 'anonymous'，浏览器会直接拒绝加载该音频，表现就是「点了没反应」。

      audio.value.addEventListener('play', () => {
        isPlaying.value = true
        isLoading.value = false
        isBuffering.value = false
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
        if ('mediaSession' in navigator) {
          try {
            navigator.mediaSession.playbackState = 'paused'
          } catch {}
        }
      })

      audio.value.addEventListener('waiting', () => {
        isBuffering.value = true
      })

      // 直播流卡住时浏览器不会触发 error，只会静默停止推进。
      // 这里主动重载一次；带 8 秒节流，避免源本身有问题时无限重载。
      audio.value.addEventListener('stalled', () => {
        if (!audio.value || !currentStation.value) return
        const now = Date.now()
        if (now - lastStallReloadAt < 8000) return
        lastStallReloadAt = now
        console.warn('音频加载停滞，尝试重载')
        audio.value.load()
        audio.value.play().catch(() => {})
      })

      audio.value.addEventListener('canplay', () => {
        isBuffering.value = false
      })

      audio.value.addEventListener('ended', () => {
        isPlaying.value = false
      })

      audio.value.addEventListener('timeupdate', () => {
        currentTime.value = audio.value?.currentTime || 0
        duration.value = audio.value?.duration || 0
      })

      audio.value.addEventListener('loadedmetadata', () => {
        duration.value = audio.value?.duration || 0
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
    }
  }

  // 直播流的首次 play() 常因流未就绪直接失败，做退避重试，最多 2 次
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
        playPromise = audioEl.play()
        await playPromise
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
    detachHls()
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
      navigator.mediaSession.metadata = new MediaMetadata({
        title: station.name,
        artist: station.country || '国内电台',
        album: '全球电台'
      })
      navigator.mediaSession.setActionHandler('play', () => {
        resumeStation()
      })
      navigator.mediaSession.setActionHandler('pause', () => {
        pauseStation()
      })
      navigator.mediaSession.setActionHandler('stop', () => {
        stopStation()
      })
      navigator.mediaSession.playbackState = 'playing'
    } catch (e) {
      console.warn('MediaSession 设置失败:', e)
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

<template>
  <div class="min-h-screen">
    <header class="page-head">
      <div class="page-head-inner">
        <BackButton />
        <h1 class="title-lg flex-1 truncate">{{ t('settings.title') }}</h1>
      </div>
    </header>

    <div class="page py-4 md:py-6">
      <div class="settings-wrap">
        <!-- 外观 -->
        <div>
          <div class="set-group-label">{{ t('settings.appearance') }}</div>
          <div class="set-group">
            <div class="set-row">
              <div>
                <h3 class="set-title">{{ t('settings.theme') }}</h3>
                <p class="set-sub">{{ isDark ? t('action.darkMode') : t('action.lightMode') }}</p>
              </div>
              <div class="seg">
                <button
                  class="seg-btn"
                  :class="{ 'seg-on': !isDark }"
                  @click="setTheme('light')"
                >
                  <SunIcon class="w-[15px] h-[15px]" />
                  {{ t('settings.themeLight') }}
                </button>
                <button class="seg-btn" :class="{ 'seg-on': isDark }" @click="setTheme('dark')">
                  <MoonIcon class="w-[15px] h-[15px]" />
                  {{ t('settings.themeDark') }}
                </button>
              </div>
            </div>

            <div class="set-row">
              <div>
                <h3 class="set-title">{{ t('settings.language') }}</h3>
                <p class="set-sub">{{ currentLanguageName }}</p>
              </div>
              <div class="seg">
                <button
                  class="seg-btn"
                  :class="{ 'seg-on': language === 'zh' }"
                  @click="changeLanguage('zh')"
                >
                  {{ t('settings.langZh') }}
                </button>
                <button
                  class="seg-btn"
                  :class="{ 'seg-on': language === 'en' }"
                  @click="changeLanguage('en')"
                >
                  {{ t('settings.langEn') }}
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- 播放 -->
        <div>
          <div class="set-group-label">{{ t('settings.playback') }}</div>
          <div class="set-group">
            <div class="set-row">
              <div class="min-w-0">
                <h3 class="set-title">{{ t('settings.volume') }}</h3>
                <p class="set-sub tnum">{{ Math.round(volume * 100) }}%</p>
              </div>
              <div class="vol-ctrl">
                <SpeakerXMarkIcon class="w-[16px] h-[16px] t3 shrink-0" />
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  :value="volume"
                  class="slider"
                  @input="onVolumeChange"
                />
                <SpeakerWaveIcon class="w-[16px] h-[16px] t3 shrink-0" />
              </div>
            </div>

            <SleepTimerInline />

            <div class="set-row">
              <div>
                <h3 class="set-title">{{ t('settings.autoPlayNext') }}</h3>
                <p class="set-sub">{{ t('settings.autoPlayNextHint') }}</p>
              </div>
              <button
                class="switch"
                :class="{ 'switch-on': autoPlayNext }"
                role="switch"
                :aria-checked="autoPlayNext"
                @click="toggleAutoPlay"
              >
                <span class="switch-dot" />
              </button>
            </div>
          </div>
        </div>

        <!-- 关于 -->
        <div>
          <div class="set-group-label">{{ t('settings.about') }}</div>
          <div class="set-group">
            <div class="set-row">
              <span class="set-title">{{ t('settings.version') }}</span>
              <span class="text-[13px] t2 tnum">v{{ appVersion }}</span>
            </div>
            <div class="set-row">
              <div class="min-w-0">
                <h3 class="set-title">{{ t('settings.checkUpdate') }}</h3>
                <p class="set-sub">{{ updateHint }}</p>
                <div v-if="updating" class="mt-2 w-40 max-w-full">
                  <div class="h-1 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/15">
                    <div
                      class="h-full rounded-full transition-all duration-300"
                      :style="{ width: pct + '%', background: 'var(--brand)' }"
                    />
                  </div>
                </div>
              </div>
              <button
                class="btn-ghost !h-9 shrink-0 !px-4 !text-[12.5px]"
                :disabled="busy"
                @click="onUpdateClick"
              >
                <ArrowPathIcon v-if="busy" class="w-[15px] h-[15px] animate-spin" />
                {{ updateBtnText }}
              </button>
            </div>
            <div v-if="isDesktop" class="set-row">
              <div class="min-w-0">
                <h3 class="set-title">{{ t('settings.proxy') }}</h3>
                <p class="set-sub">{{ t('settings.proxyHint') }}</p>
              </div>
              <input
                v-model="proxyInput"
                class="h-9 w-56 max-w-[45%] rounded-xl border border-black/10 bg-transparent px-3 text-[12.5px] t1 outline-none focus:border-black/25 dark:border-white/15 dark:focus:border-white/30"
                placeholder="http://127.0.0.1:7890"
                spellcheck="false"
                @change="saveProxy"
                @blur="saveProxy"
              />
            </div>
            <div class="set-row">
              <span class="set-title">{{ t('settings.runningOn') }}</span>
              <span class="text-[13px] t2">{{ deviceType }}</span>
            </div>
            <div class="set-row">
              <span class="set-title">{{ t('settings.source') }}</span>
              <span class="text-[13px] t2">{{ t('settings.sourceCdn') }}</span>
            </div>
            <a
              class="set-row"
              href="https://github.com/zzgpy1/diantai"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span class="set-title">{{ t('settings.projectHome') }}</span>
              <span class="flex items-center gap-1 text-[13px]" style="color: var(--brand)">
                zzgpy1/diantai
                <ArrowTopRightOnSquareIcon class="w-[14px] h-[14px]" />
              </span>
            </a>
            <div class="set-row">
              <span class="text-[12px] t3">{{ t('settings.copyright', { year: currentYear }) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useSettingsStore } from '@/stores/settings'
import { usePlayerStore } from '@/stores/player'
import BackButton from '@/components/common/BackButton.vue'
import SleepTimerInline from '@/components/common/SleepTimer.vue'
import {
  SunIcon,
  MoonIcon,
  SpeakerWaveIcon,
  SpeakerXMarkIcon,
  ArrowTopRightOnSquareIcon,
  ArrowPathIcon
} from '@heroicons/vue/24/outline'
import pkg from '@/../package.json'
import { platform } from '@/utils/platform'
import {
  updateState,
  refreshUpdate,
  startUpdate,
  isUpdating,
  getUpdateProxy,
  setUpdateProxy
} from '@/services/appUpdater'
import { useToastStore } from '@/stores/toast'

const { t, locale } = useI18n()
const settingsStore = useSettingsStore()
const playerStore = usePlayerStore()

const language = ref(settingsStore.language)
const volume = ref(settingsStore.volume)
const autoPlayNext = ref(settingsStore.autoPlayNext)
const appVersion = pkg.version
const currentYear = new Date().getFullYear()

// ---- 下载代理（桌面端直连 GitHub 太慢时用）----
const isDesktop = computed(() => platform.isDesktop())
const proxyInput = ref(getUpdateProxy())
const saveProxy = () => {
  const before = getUpdateProxy()
  const next = proxyInput.value.trim()
  if (before === next) return
  setUpdateProxy(next)
  proxyInput.value = next
  toastStore.showInfo(next ? t('settings.proxySaved') : t('settings.proxyCleared'))
}

// ---- 检查更新（三端统一走 appUpdater）----
const toastStore = useToastStore()
const checking = computed(() => updateState.phase === 'checking')
const updating = computed(() => isUpdating())
const busy = computed(() => checking.value || updating.value)
const pct = computed(() => updateState.percent)
const updateHint = computed(() => {
  switch (updateState.phase) {
    case 'checking':
      return t('settings.checkingHint')
    case 'available':
      return t('settings.foundNew', { v: updateState.latest?.version ?? '' })
    case 'downloading':
      return updateState.percent
        ? t('settings.downloadingPct', { p: updateState.percent })
        : t('settings.downloadingHint')
    case 'installing':
      return updateState.message || t('settings.installingHint')
    case 'latest':
      return t('settings.latest', { v: updateState.current ?? '' })
    case 'error':
      return updateState.message || t('settings.checkFailed')
    default:
      return t('settings.updateHint')
  }
})
const updateBtnText = computed(() => {
  switch (updateState.phase) {
    case 'checking':
      return t('settings.checking')
    case 'downloading':
      return t('settings.downloading')
    case 'installing':
      return t('settings.installing')
    case 'available':
      return t('settings.updateNow')
    default:
      return t('settings.check')
  }
})

const onUpdateClick = async () => {
  if (busy.value) return
  if (updateState.phase === 'available' || updateState.phase === 'downloaded') {
    const ok = await startUpdate()
    if (ok && updateState.phase === 'installing') {
      toastStore.showInfo(t('settings.installSoon'))
    }
    return
  }
  const st = await refreshUpdate()
  if (st.phase === 'error') {
    toastStore.showError(st.message)
    return
  }
  if (st.phase === 'available') {
    toastStore.showInfo(t('settings.foundToast', { v: st.latest?.version ?? '' }))
  } else if (st.phase === 'latest') {
    toastStore.showInfo(t('settings.latestToast'))
  }
}

const isDark = computed(() => settingsStore.theme === 'dark')

const deviceType = computed(() => {
  const plat = platform.getPlatform()
  if (plat === 'electron') return t('settings.deviceDesktop')
  if (plat === 'capacitor') return t('settings.deviceAndroid')
  return t('settings.deviceWeb')
})

const currentLanguageName = computed(() =>
  language.value === 'zh' ? t('settings.langNameZh') : t('settings.langNameEn')
)

const setTheme = (mode: 'light' | 'dark') => settingsStore.setTheme(mode)

const changeLanguage = (lang: string) => {
  language.value = lang
  settingsStore.setLanguage(lang)
  locale.value = lang
}

const onVolumeChange = (e: Event) => {
  const target = e.target as HTMLInputElement
  volume.value = parseFloat(target.value)
  playerStore.setVolume(volume.value)
  settingsStore.setVolume(volume.value)
}

const toggleAutoPlay = () => {
  autoPlayNext.value = !autoPlayNext.value
  settingsStore.autoPlayNext = autoPlayNext.value
  localStorage.setItem('autoPlayNext', String(autoPlayNext.value))
}
</script>

<style scoped>
.settings-wrap {
  max-width: 720px;
  margin-inline: auto;
}

/* 分段控件 */
.seg {
  display: inline-flex;
  padding: 3px;
  border-radius: 999px;
  background: var(--card-2);
  border: 1px solid var(--line);
  flex-shrink: 0;
}
.seg-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 30px;
  padding-inline: 12px;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 550;
  color: var(--text-2);
  transition: all 0.16s ease;
}
.seg-on {
  color: var(--text);
  background: var(--card);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.12);
}

/* 开关 */
.switch {
  position: relative;
  width: 46px;
  height: 28px;
  border-radius: 999px;
  background: var(--line-strong);
  transition: background 0.18s ease;
  flex-shrink: 0;
}
.switch-on {
  background: var(--brand);
}
.switch-dot {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 22px;
  height: 22px;
  border-radius: 999px;
  background: #fff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
  transition: transform 0.18s ease;
}
.switch-on .switch-dot {
  transform: translateX(18px);
}

/* 音量滑杆 */
.vol-ctrl {
  display: flex;
  align-items: center;
  gap: 8px;
  /* 可收缩：窄屏时让滑杆让步，不再把卡片撑破 */
  flex: 0 1 150px;
  min-width: 0;
}
@media (min-width: 768px) {
  .vol-ctrl {
    flex-basis: 210px;
  }
}
.slider {
  -webkit-appearance: none;
  appearance: none;
  flex: 1 1 0;
  width: 100%;
  min-width: 0;
  height: 4px;
  border-radius: 999px;
  background: var(--line-strong);
  outline: none;
}
.slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 16px;
  height: 16px;
  border-radius: 999px;
  background: #fff;
  border: 1px solid var(--line-strong);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.25);
  cursor: pointer;
}
.slider::-moz-range-thumb {
  width: 16px;
  height: 16px;
  border: 1px solid var(--line-strong);
  border-radius: 999px;
  background: #fff;
  cursor: pointer;
}
</style>

<template>
  <div class="min-h-screen">
    <header class="page-head">
      <div class="page-head-inner">
        <BackButton />
        <h1 class="title-lg flex-1 truncate">设置</h1>
      </div>
    </header>

    <div class="page py-4 md:py-6">
      <div class="settings-wrap">
        <!-- 外观 -->
        <div>
          <div class="set-group-label">外观</div>
          <div class="set-group">
            <div class="set-row">
              <div>
                <h3 class="set-title">主题</h3>
                <p class="set-sub">{{ isDark ? '深色模式' : '浅色模式' }}</p>
              </div>
              <div class="seg">
                <button
                  class="seg-btn"
                  :class="{ 'seg-on': !isDark }"
                  @click="setTheme('light')"
                >
                  <SunIcon class="w-[15px] h-[15px]" />
                  浅色
                </button>
                <button class="seg-btn" :class="{ 'seg-on': isDark }" @click="setTheme('dark')">
                  <MoonIcon class="w-[15px] h-[15px]" />
                  深色
                </button>
              </div>
            </div>

            <div class="set-row">
              <div>
                <h3 class="set-title">语言</h3>
                <p class="set-sub">{{ currentLanguageName }}</p>
              </div>
              <div class="seg">
                <button
                  class="seg-btn"
                  :class="{ 'seg-on': language === 'zh' }"
                  @click="changeLanguage('zh')"
                >
                  中文
                </button>
                <button
                  class="seg-btn"
                  :class="{ 'seg-on': language === 'en' }"
                  @click="changeLanguage('en')"
                >
                  EN
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- 播放 -->
        <div>
          <div class="set-group-label">播放</div>
          <div class="set-group">
            <div class="set-row">
              <div class="min-w-0">
                <h3 class="set-title">音量</h3>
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
                <h3 class="set-title">自动连播</h3>
                <p class="set-sub">一个台断了自动换下一个</p>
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
          <div class="set-group-label">关于</div>
          <div class="set-group">
            <div class="set-row">
              <span class="set-title">版本</span>
              <span class="text-[13px] t2 tnum">v{{ appVersion }}</span>
            </div>
            <div class="set-row">
              <div class="min-w-0">
                <h3 class="set-title">检查更新</h3>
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
                <h3 class="set-title">下载代理</h3>
                <p class="set-sub">直连 GitHub 慢就填自己的代理，留空走公共中转</p>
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
              <span class="set-title">运行环境</span>
              <span class="text-[13px] t2">{{ deviceType }}</span>
            </div>
            <div class="set-row">
              <span class="set-title">音源</span>
              <span class="text-[13px] t2">国内官方 CDN</span>
            </div>
            <a
              class="set-row"
              href="https://github.com/zzgpy1/diantai"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span class="set-title">项目主页</span>
              <span class="flex items-center gap-1 text-[13px]" style="color: var(--brand)">
                zzgpy1/diantai
                <ArrowTopRightOnSquareIcon class="w-[14px] h-[14px]" />
              </span>
            </a>
            <div class="set-row">
              <span class="text-[12px] t3">© {{ currentYear }} 全球电台 · 仅用于个人收听</span>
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

const { locale } = useI18n()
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
  toastStore.showInfo(next ? '下载代理已保存，下次更新走代理' : '已清空下载代理')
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
      return '正在检查更新…'
    case 'available':
      return `发现新版本 v${updateState.latest?.version}，点右边直接装`
    case 'downloading':
      return updateState.percent
        ? `正在下载 ${updateState.percent}%`
        : '正在下载，请稍候…'
    case 'installing':
      return updateState.message || '正在打开安装程序…'
    case 'latest':
      return `已是最新版本 v${updateState.current}`
    case 'error':
      return updateState.message || '检查失败，请稍后重试'
    default:
      return '应用内直接下载并安装，不用再去网页翻 Release'
  }
})
const updateBtnText = computed(() => {
  switch (updateState.phase) {
    case 'checking':
      return '检查中'
    case 'downloading':
      return '下载中'
    case 'installing':
      return '安装中'
    case 'available':
      return '立即更新'
    default:
      return '检查'
  }
})

const onUpdateClick = async () => {
  if (busy.value) return
  if (updateState.phase === 'available' || updateState.phase === 'downloaded') {
    const ok = await startUpdate()
    if (ok && updateState.phase === 'installing') {
      toastStore.showInfo('应用即将自动退出并开始安装，装完重新打开即可')
    }
    return
  }
  const st = await refreshUpdate()
  if (st.phase === 'error') {
    toastStore.showError(st.message)
    return
  }
  if (st.phase === 'available') {
    toastStore.showInfo(`发现新版本 v${st.latest?.version}`)
  } else if (st.phase === 'latest') {
    toastStore.showInfo('当前已是最新版本')
  }
}

const isDark = computed(() => settingsStore.theme === 'dark')

const deviceType = computed(() => {
  const plat = platform.getPlatform()
  if (plat === 'electron') return '电脑端'
  if (plat === 'capacitor') return 'Android'
  return '网页'
})

const currentLanguageName = computed(() => (language.value === 'zh' ? '简体中文' : 'English'))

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

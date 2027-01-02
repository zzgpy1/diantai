<template>
  <div class="min-h-screen">
    <header class="page-head">
      <div class="page-head-inner">
        <BackButton />
        <h1 class="title-lg flex-1 truncate">{{ station ? station.name : t('detail.title') }}</h1>
      </div>
    </header>

    <div class="page py-4 md:py-6">
      <!-- 加载 -->
      <div v-if="loading" class="max-w-[720px] mx-auto">
        <div class="card p-6 flex items-center gap-4">
          <div class="skeleton w-[88px] h-[88px] rounded-[24px]" />
          <div class="flex-1 space-y-3">
            <div class="skeleton h-4 w-2/3" />
            <div class="skeleton h-3 w-1/3" />
          </div>
        </div>
      </div>

      <div v-else-if="station" class="max-w-[720px] mx-auto">
        <!-- 主卡：大台标 + 居中操作区 -->
        <div class="hero card">
          <div class="hero-glow" />
          <div class="hero-body">
            <img
              v-if="station.favicon && !imgBroken"
              :src="station.favicon"
              :alt="station.name"
              class="hero-logo"
              :class="isLocalTvLogo ? 'bg-[#15181d]' : 'bg-white'"
              @error="imgBroken = true"
            />
            <div
              v-else
              class="hero-logo cover-fallback"
              :style="{ backgroundImage: badgeGradient, fontSize: badgeFontSize }"
            >
              {{ badge.text }}
            </div>

            <h1 class="hero-name">{{ station.name }}</h1>
            <p class="hero-sub">{{ subtitle }}</p>

            <div class="flex items-center justify-center gap-1.5 mt-2 min-h-[22px]">
              <span
                v-if="probeStatus === 'dead'"
                class="tag"
                style="color: var(--danger); background: color-mix(in srgb, var(--danger) 12%, transparent)"
              >
                {{ t('meta.sourceDead') }}
              </span>
              <span
                v-else-if="probeStatus === 'ok'"
                class="tag"
                style="color: var(--ok); background: color-mix(in srgb, var(--ok) 14%, transparent)"
              >
                {{ t('meta.sourceOk') }}
              </span>
              <span v-if="isCurrentPlaying" class="tag brand-tag">{{ t('meta.listening') }}</span>
            </div>

            <div class="flex items-center justify-center gap-3 mt-5">
              <button
                class="hero-play"
                :disabled="probeStatus === 'dead'"
                :title="isCurrentPlaying ? t('action.pause') : t('action.listen')"
                @click="handlePlay"
              >
                <PauseIcon v-if="isCurrentPlaying" class="w-[24px] h-[24px]" />
                <PlayIcon v-else class="w-[24px] h-[24px] translate-x-[1px]" />
              </button>
              <button
                class="hero-fav"
                :title="isFavorited ? t('action.unfavorite') : t('action.favorite')"
                :style="isFavorited ? 'color: var(--danger)' : ''"
                @click="toggleFavorite"
              >
                <HeartIcon class="w-[20px] h-[20px]" :class="isFavorited ? 'fill-current' : ''" />
              </button>
            </div>
          </div>
        </div>

        <!-- 信息 -->
        <div class="mt-3">
          <div class="set-group-label">{{ t('detail.info') }}</div>
          <div class="set-group">
            <div class="set-row">
              <span class="set-title">{{ t('detail.region') }}</span>
              <span class="text-[13px] t2">{{ station.country || t('detail.unknown') }}{{ station.state ? ' · ' + station.state : '' }}</span>
            </div>
            <div class="set-row">
              <span class="set-title">{{ t('detail.category') }}</span>
              <span class="text-[13px] t2">{{ tagLabelList.length ? tagLabelList.join(' · ') : t('tag.fullService') }}</span>
            </div>
            <div class="set-row">
              <span class="set-title">{{ t('detail.transport') }}</span>
              <span class="text-[13px] t2">{{ t('detail.hls') }}</span>
            </div>
            <div class="set-row">
              <span class="set-title">{{ t('detail.bitrate') }}</span>
              <span class="text-[13px] t2 tnum">{{ station.bitrate ? station.bitrate + ' kbps' : t('detail.adaptive') }}</span>
            </div>
            <div class="set-row">
              <span class="set-title">{{ t('detail.language') }}</span>
              <span class="text-[13px] t2">{{ station.language || t('detail.zhLang') }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 找不到 -->
      <div v-else class="empty">
        <SignalSlashIcon class="w-9 h-9 mx-auto mb-3 t3" />
        <p class="text-[14px] font-medium t1">{{ t('detail.notFound') }}</p>
        <router-link to="/" class="btn-primary mt-4">{{ t('detail.backHome') }}</router-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useRadioStore } from '@/stores/radio'
import { usePlayerStore } from '@/stores/player'
import { useFavoritesStore } from '@/stores/favorites'
import { useToastStore } from '@/stores/toast'
import type { RadioStation } from '@/types/radio'
import BackButton from '@/components/common/BackButton.vue'
import { PlayIcon, PauseIcon, HeartIcon, SignalSlashIcon } from '@heroicons/vue/24/outline'
import { generateStationIcon } from '@/utils/iconGenerator'

const route = useRoute()
const radioStore = useRadioStore()
const playerStore = usePlayerStore()
const favoritesStore = useFavoritesStore()
const toastStore = useToastStore()
const { t } = useI18n()

const station = ref<RadioStation | null>(null)
const loading = ref(true)
const imgBroken = ref(false)

const initial = computed(() => (station.value?.name || '?').charAt(0).toUpperCase())

// 兜底徽标：与列表卡片同一套规则，详情页大图也不会空着
const badge = computed(() => generateStationIcon(station.value?.name || ''))
const badgeGradient = computed(
  () => `linear-gradient(135deg, ${badge.value.from} 0%, ${badge.value.to} 100%)`
)
const badgeFontSize = computed(() => {
  const l = badge.value.text.length
  return l <= 2 ? '32px' : l <= 4 ? '26px' : '19px'
})

const isLocalTvLogo = computed(() => (station.value?.favicon || '').includes('logos/tv/'))

const tags = computed(() => {
  if (!station.value?.tags) return []
  return station.value.tags
    .split(',')
    .map(x => x.trim())
    .filter(Boolean)
})

const TAG_KEYS: Record<string, string> = {
  music: 'tag.music',
  news: 'tag.news',
  traffic: 'tag.traffic',
  culture: 'tag.culture',
  economy: 'tag.economy',
  sports: 'tag.sports',
  story: 'tag.story',
  life: 'tag.life',
  countryside: 'tag.countryside',
  education: 'tag.education',
  ethnic: 'tag.ethnic',
  talk: 'tag.talk',
  information: 'tag.information',
  'full service': 'tag.fullService',
  children: 'tag.children',
  kids: 'tag.children',
  local: 'tag.local',
  public: 'tag.public',
  weather: 'tag.weather',
  oldies: 'tag.oldies',
  pop: 'tag.pop',
  classic: 'tag.classic',
  classical: 'tag.classic',
  jazz: 'tag.jazz',
  rock: 'tag.rock',
  folk: 'tag.folk',
  religion: 'tag.religion',
  opera: 'tag.opera',
  film: 'tag.film',
  tv: 'tag.tv',
  entertainment: 'tag.entertainment',
  comedy: 'tag.comedy'
}

const tagLabelList = computed(() =>
  tags.value.map(x => (TAG_KEYS[x] ? t(TAG_KEYS[x]) : x))
)

const subtitle = computed(() => {
  const s = station.value
  if (!s) return ''
  const bits: string[] = []
  if (s.country) bits.push(s.country)
  if (tagLabelList.value.length) bits.push(tagLabelList.value[0])
  return bits.join(' · ') || t('meta.liveRadio')
})

const probeStatus = computed(() =>
  station.value ? radioStore.getProbeStatus(station.value.stationuuid) : 'unknown'
)

const isFavorited = computed(() =>
  station.value ? favoritesStore.isFavorite(station.value.stationuuid) : false
)

const isCurrentPlaying = computed(
  () => playerStore.currentStation?.stationuuid === station.value?.stationuuid && playerStore.isPlaying
)

const handlePlay = async () => {
  if (!station.value) return
  if (isCurrentPlaying.value) {
    playerStore.pauseStation()
    return
  }
  try {
    await playerStore.playStation(station.value)
  } catch {
    toastStore.showError(t('detail.playFailed'))
  }
}

const toggleFavorite = () => {
  if (!station.value) return
  favoritesStore.toggleFavorite(station.value)
  toastStore.showInfo(isFavorited.value ? t('toast.favRemoved') : t('toast.favAdded'))
}

watch(
  () => route.params.uuid,
  () => {
    imgBroken.value = false
  }
)

onMounted(async () => {
  const uuid = route.params.uuid as string
  try {
    const result = await radioStore.getStationByUUID(uuid)
    if (result) {
      station.value = result
      document.title = `${result.name} · ${t('brand.app')}`
    }
  } catch {
    toastStore.showError(t('detail.loadFailed'))
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.tag {
  display: inline-block;
  font-size: 11px;
  font-weight: 550;
  line-height: 1;
  padding: 5px 8px;
  border-radius: 999px;
  color: var(--text-2);
  background: var(--card-2);
  border: 1px solid var(--line);
  max-width: 160px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.empty {
  padding: 64px 16px;
  text-align: center;
}

.hero {
  position: relative;
  overflow: hidden;
  padding: 30px 20px 26px;
}

.hero-glow {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(
    120% 80% at 50% 0%,
    color-mix(in srgb, var(--brand) 20%, transparent) 0%,
    transparent 68%
  );
}

.hero-body {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.hero-logo {
  width: 112px;
  height: 112px;
  border-radius: 30px;
  object-fit: contain;
  box-shadow: 0 12px 30px rgba(15, 20, 30, 0.18);
}

.hero-name {
  margin-top: 16px;
  font-size: 21px;
  font-weight: 700;
  line-height: 1.3;
  color: var(--text-1);
  letter-spacing: 0.2px;
}

.hero-sub {
  margin-top: 5px;
  font-size: 13px;
  color: var(--text-3);
}

.brand-tag {
  color: var(--brand);
  background: color-mix(in srgb, var(--brand) 12%, transparent);
  border-color: transparent;
}

.hero-play {
  display: grid;
  place-items: center;
  width: 64px;
  height: 64px;
  border-radius: 999px;
  background: var(--brand);
  color: #fff;
  box-shadow: 0 10px 24px color-mix(in srgb, var(--brand) 38%, transparent);
  transition: transform 0.16s ease, filter 0.16s ease;
}
html.dark .hero-play {
  color: #06121f;
}
.hero-play:hover:not(:disabled) {
  filter: brightness(1.07);
}
.hero-play:active:not(:disabled) {
  transform: scale(0.94);
}
.hero-play:disabled {
  background: var(--line-strong);
  box-shadow: none;
  color: var(--text-3);
  cursor: not-allowed;
}

.hero-fav {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: var(--bg-elev);
  color: var(--text-2);
  transition: transform 0.16s ease, border-color 0.16s ease;
}
.hero-fav:hover {
  border-color: var(--line-strong);
}
.hero-fav:active {
  transform: scale(0.94);
}
</style>

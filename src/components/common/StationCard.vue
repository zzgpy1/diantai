<template>
  <article
    class="scard"
    :class="{ 'is-current': isCurrent, 'is-dead': isDead }"
    role="button"
    tabindex="0"
    @click="goToDetail"
    @keydown.enter="goToDetail"
    @mouseenter="onHover"
    @focus="onHover"
  >
    <!-- 台标 -->
    <div class="scard-art">
      <img
        v-if="station.favicon && !imgBroken"
        :src="station.favicon"
        :alt="station.name"
        class="scard-img"
        :class="isLocalTvLogo ? 'bg-[#15181d]' : 'bg-white'"
        loading="lazy"
        @error="imgBroken = true"
      />
      <div
        v-else
        class="scard-img scard-fallback"
        :style="{ backgroundImage: badgeGradient, fontSize: badgeFontSize }"
      >
        {{ badge.text }}
      </div>

      <span v-if="isCurrent && playerStore.isPlaying" class="eq" aria-hidden="true">
        <i /><i /><i />
      </span>
      <span v-if="isDead" class="dead-chip">{{ t('meta.dead') }}</span>
    </div>

    <!-- 台名 / 元信息 -->
    <h3 class="scard-name">{{ station.name }}</h3>
    <p class="scard-meta">{{ meta }}</p>

    <!-- 操作行 -->
    <div class="scard-foot" @click.stop>
      <button
        class="foot-btn"
        :class="{ 'is-fav': isFav }"
        :title="isFav ? t('action.unfavorite') : t('action.favorite')"
        @click="toggleFavorite"
      >
        <HeartIcon class="w-[17px] h-[17px]" :class="isFav ? 'fill-current' : ''" />
      </button>
      <button
        class="foot-play"
        :disabled="isDead"
        :title="isDead ? t('meta.noResponse') : isCurrent && playerStore.isPlaying ? t('action.pause') : t('action.play')"
        @click="handlePlay"
      >
        <PauseIcon v-if="isCurrent && playerStore.isPlaying" class="w-[17px] h-[17px]" />
        <PlayIcon v-else class="w-[17px] h-[17px] translate-x-[1px]" />
      </button>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { usePlayerStore } from '@/stores/player'
import { useRadioStore } from '@/stores/radio'
import { useFavoritesStore } from '@/stores/favorites'
import { useToastStore } from '@/stores/toast'
import { useHealthStore } from '@/stores/health'
import type { RadioStation } from '@/types/radio'
import { generateStationIcon } from '@/utils/iconGenerator'
import { PlayIcon, PauseIcon, HeartIcon } from '@heroicons/vue/24/outline'

const props = defineProps<{ station: RadioStation }>()

const router = useRouter()
const { t } = useI18n()
const playerStore = usePlayerStore()
const radioStore = useRadioStore()
const healthStore = useHealthStore()
const favoritesStore = useFavoritesStore()
const toastStore = useToastStore()

const imgBroken = ref(false)

// 兜底徽标：按台名生成 1-6 字的渐变图标，保证每张卡片都有台标
const badge = computed(() => generateStationIcon(props.station.name || ''))
const badgeGradient = computed(
  () => `linear-gradient(150deg, ${badge.value.from} 0%, ${badge.value.to} 100%)`
)
const badgeFontSize = computed(() => {
  const l = badge.value.text.length
  return l <= 2 ? '18px' : l <= 4 ? '14px' : '12px'
})

// 电视/卫视台标多为白色图形，浅色卡片上看不清，给深色底
const isLocalTvLogo = computed(() => (props.station.favicon || '').includes('logos/tv/'))

const isFav = computed(() => favoritesStore.isFavorite(props.station.stationuuid))

const isCurrent = computed(
  () => playerStore.currentStation?.stationuuid === props.station.stationuuid
)

const DEAD_TTL = 30 * 60 * 1000
const probeStatus = computed<'ok' | 'dead' | undefined>(() => {
  const h = healthStore.records.value[props.station.stationuuid]
  if (h && h.st === 'dead' && Date.now() - h.t < DEAD_TTL) return 'dead'
  if (h && h.st === 'ok') return 'ok'
  return radioStore.getProbeStatus(props.station.stationuuid)
})
const isDead = computed(() => probeStatus.value === 'dead')

// 鼠标停在卡片上就先把这条流握起来（手机没有 hover，天然不受影响），
// 点播放时省掉 TCP/TLS 握手和首包的 1~2 秒等待。
const onHover = () => {
  if (isDead.value) return
  playerStore.warmUpStation(props.station)
}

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
  film: 'tag.film',
  tv: 'tag.tv',
  opera: 'tag.opera',
  entertainment: 'tag.entertainment',
  information: 'tag.information',
  'full service': 'tag.fullService',
  children: 'tag.children',
  kids: 'tag.children',
  olympics: 'tag.sports',
  religion: 'tag.religion',
  oldies: 'tag.oldies',
  pop: 'tag.pop',
  classic: 'tag.classic',
  classical: 'tag.classic',
  jazz: 'tag.jazz',
  rock: 'tag.rock',
  folk: 'tag.folk',
  local: 'tag.local',
  public: 'tag.public',
  weather: 'tag.weather',
  business: 'tag.economy',
  finance: 'tag.economy',
  comedy: 'tag.comedy',
  newsTalk: 'tag.talk'
}

const meta = computed(() => {
  const s = props.station
  const bits: string[] = []
  if (s.country) bits.push(s.country)
  else if (s.state) bits.push(s.state)
  const firstTag = (s.tags || '')
    .split(',')
    .map(x => x.trim())
    .filter(Boolean)[0]
  if (firstTag) bits.push(TAG_KEYS[firstTag] ? t(TAG_KEYS[firstTag]) : firstTag)
  return bits.join(' · ') || t('meta.liveRadio')
})

watch(
  () => props.station.stationuuid,
  () => {
    imgBroken.value = false
  }
)

const goToDetail = () => {
  router.push(`/station/${props.station.stationuuid}`)
}

const toggleFavorite = () => {
  favoritesStore.toggleFavorite(props.station)
  toastStore.showInfo(isFav.value ? t('toast.favRemoved') : t('toast.favAdded'))
}

const handlePlay = async () => {
  if (isDead.value) {
    toastStore.showError(t('toast.stationDead'))
    return
  }
  if (isCurrent.value && playerStore.isPlaying) {
    playerStore.pauseStation()
    return
  }
  try {
    await playerStore.playStation(props.station)
  } catch {
    toastStore.showError(t('toast.playFailed'))
  }
}
</script>

<style scoped>
.scard {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0;
  padding: 14px 10px 10px;
  border-radius: 18px;
  background: var(--bg-elev);
  border: 1px solid var(--line);
  box-shadow: 0 1px 2px rgba(15, 20, 30, 0.04);
  cursor: pointer;
  outline: none;
  transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
}

.scard:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 22px rgba(15, 20, 30, 0.09);
}

.scard:focus-visible {
  box-shadow: 0 0 0 4px var(--brand-weak);
}

.scard.is-current {
  border-color: color-mix(in srgb, var(--brand) 55%, var(--line));
  background: color-mix(in srgb, var(--brand) 6%, var(--bg-elev));
}

.scard.is-dead {
  opacity: 0.55;
  filter: saturate(0.35);
}

.scard-art {
  position: relative;
  margin-bottom: 10px;
}

.scard-img {
  width: 64px;
  height: 64px;
  border-radius: 19px;
  object-fit: contain;
  box-shadow:
    0 2px 8px rgba(15, 20, 30, 0.1),
    0 0 0 1px rgba(15, 20, 30, 0.07);
}

.scard-fallback {
  display: grid;
  place-items: center;
  color: #fff;
  font-weight: 700;
  letter-spacing: 0.3px;
  line-height: 1;
  text-align: center;
  padding: 0 3px;
  box-shadow: inset 0 0 0 1.5px rgba(255, 255, 255, 0.18), 0 2px 8px rgba(15, 20, 30, 0.1);
}

.scard-name {
  font-size: 13.5px;
  font-weight: 600;
  line-height: 1.32;
  color: var(--text-1);
  text-align: center;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 2.64em;
  word-break: break-word;
}

.scard-meta {
  font-size: 11.5px;
  color: var(--text-3);
  text-align: center;
  margin-top: 3px;
  width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.scard-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  margin-top: 10px;
  padding: 0 2px;
}

.foot-btn {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 999px;
  color: var(--text-3);
  transition: color 0.15s ease, background 0.15s ease;
}
.foot-btn:hover {
  background: var(--bg-sunken);
  color: var(--text-1);
}
.foot-btn.is-fav {
  color: var(--danger);
}

.foot-play {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 999px;
  background: var(--brand);
  color: #fff;
  transition: transform 0.16s ease, filter 0.16s ease;
}
html.dark .foot-play {
  color: #06121f;
}
.foot-play:hover:not(:disabled) {
  filter: brightness(1.08);
}
.foot-play:active:not(:disabled) {
  transform: scale(0.92);
}
.foot-play:disabled {
  background: var(--line-strong);
  color: var(--text-3);
  cursor: not-allowed;
}

.dead-chip {
  position: absolute;
  left: 50%;
  bottom: -6px;
  transform: translateX(-50%);
  font-size: 9.5px;
  font-weight: 600;
  line-height: 1;
  padding: 3px 6px;
  border-radius: 999px;
  color: var(--danger);
  background: color-mix(in srgb, var(--danger) 14%, var(--bg-elev));
  white-space: nowrap;
}

/* 播放中的三根跳动音柱 */
.eq {
  position: absolute;
  right: -4px;
  bottom: -4px;
  display: flex;
  align-items: flex-end;
  gap: 2px;
  height: 14px;
  padding: 2px 4px;
  border-radius: 999px;
  background: var(--bg-elev);
  border: 1px solid var(--line);
}
.eq i {
  display: block;
  width: 2px;
  border-radius: 2px;
  background: var(--brand);
  animation: eq 0.9s ease-in-out infinite;
}
.eq i:nth-child(1) {
  height: 5px;
  animation-delay: 0s;
}
.eq i:nth-child(2) {
  height: 9px;
  animation-delay: 0.18s;
}
.eq i:nth-child(3) {
  height: 6px;
  animation-delay: 0.36s;
}
@keyframes eq {
  0%,
  100% {
    transform: scaleY(0.5);
  }
  50% {
    transform: scaleY(1);
  }
}
</style>

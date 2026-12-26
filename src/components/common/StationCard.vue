<template>
  <div
    class="station-card card card-hover"
    :class="{ 'is-current': isCurrent, 'is-dead': isDead }"
    role="button"
    tabindex="0"
    @click="goToDetail"
    @keydown.enter="goToDetail"
  >
    <!-- 台标 -->
    <div class="relative shrink-0">
      <img
        v-if="station.favicon && !imgBroken && !isTvLogo"
        :src="station.favicon"
        :alt="station.name"
        class="w-[46px] h-[46px] rounded-[13px] object-cover"
        loading="lazy"
        @error="imgBroken = true"
      />
      <div
        v-else
        class="w-[46px] h-[46px] rounded-[13px] cover-fallback"
        :style="{ backgroundImage: badgeGradient, fontSize: badgeFontSize }"
      >
        {{ badge.text }}
      </div>
      <span v-if="isCurrent && playerStore.isPlaying" class="eq" aria-hidden="true">
        <i /><i /><i />
      </span>
    </div>

    <!-- 文字 -->
    <div class="min-w-0 flex-1">
      <div class="flex items-center gap-2 min-w-0">
        <h3 class="text-[14.5px] font-semibold t1 truncate leading-tight">{{ station.name }}</h3>
        <span v-if="isDead" class="dead-chip">无响应</span>
      </div>
      <p class="text-[12px] t3 truncate leading-tight mt-[4px]">{{ meta }}</p>
    </div>

    <!-- 操作 -->
    <div class="flex items-center gap-1 shrink-0" @click.stop>
      <button class="icon-btn" :title="isFav ? '取消收藏' : '收藏'" @click="toggleFavorite">
        <HeartIcon
          class="w-[18px] h-[18px]"
          :class="isFav ? 'fill-current' : ''"
          :style="isFav ? 'color: var(--danger)' : ''"
        />
      </button>
      <button
        class="card-play"
        :disabled="isDead"
        :title="isDead ? '该电台当前无响应' : isCurrent && playerStore.isPlaying ? '暂停' : '播放'"
        @click="handlePlay"
      >
        <PauseIcon v-if="isCurrent && playerStore.isPlaying" class="w-[16px] h-[16px]" />
        <PlayIcon v-else class="w-[16px] h-[16px]" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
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
const playerStore = usePlayerStore()
const radioStore = useRadioStore()
const healthStore = useHealthStore()
const favoritesStore = useFavoritesStore()
const toastStore = useToastStore()

const imgBroken = ref(false)

const initial = computed(() => (props.station.name || '?').charAt(0).toUpperCase())

// 兜底徽标：按台名生成 1-4 字的渐变方块，保证每张卡片都有台标
const badge = computed(() => generateStationIcon(props.station.name || ''))
const badgeGradient = computed(
  () => `linear-gradient(135deg, ${badge.value.from} 0%, ${badge.value.to} 100%)`
)
const badgeFontSize = computed(() => {
  const l = badge.value.text.length
  return l <= 2 ? '15px' : l <= 4 ? '12px' : '10px'
})

// 46px 卡片里横向电视台标会被压到 20px 高、糊成一团，所以列表统一用渐变徽标；
// 真台标只在详情页大尺寸（88px）显示
const isTvLogo = computed(() => (props.station.favicon || '').includes('logos/tv/'))

const isFav = computed(() => favoritesStore.isFavorite(props.station.stationuuid))

const isCurrent = computed(
  () => playerStore.currentStation?.stationuuid === props.station.stationuuid
)

// 后台巡检：dead 表示这条流当前连不上，标灰禁点。
// 先认持久化的巡检结论（跨会话有效），再退回本次会话的临时预检结果。
const DEAD_TTL = 30 * 60 * 1000
const probeStatus = computed<'ok' | 'dead' | undefined>(() => {
  const h = healthStore.records.value[props.station.stationuuid]
  if (h && h.st === 'dead' && Date.now() - h.t < DEAD_TTL) return 'dead'
  if (h && h.st === 'ok') return 'ok'
  return radioStore.getProbeStatus(props.station.stationuuid)
})
const isDead = computed(() => probeStatus.value === 'dead')

// 副标题：地区 · 分类（英文 tag 映射成中文，别把 M3U8 这种内部名词摆给用户）
const TAG_LABELS: Record<string, string> = {
  music: '音乐',
  news: '新闻',
  traffic: '交通',
  culture: '文艺',
  economy: '财经',
  sports: '体育',
  story: '评书',
  life: '生活',
  countryside: '乡村',
  education: '教育',
  ethnic: '民族'
}

const meta = computed(() => {
  const s = props.station
  const bits: string[] = []
  if (s.country) bits.push(s.country)
  else if (s.state) bits.push(s.state)
  const firstTag = (s.tags || '')
    .split(',')
    .map(t => t.trim())
    .filter(Boolean)[0]
  if (firstTag) bits.push(TAG_LABELS[firstTag] || firstTag)
  return bits.join(' · ') || '直播电台'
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
  toastStore.showInfo(isFav.value ? '已取消收藏' : '已添加收藏')
}

const handlePlay = async () => {
  if (isDead.value) {
    toastStore.showError('该电台当前无响应，换一个试试')
    return
  }
  if (isCurrent.value && playerStore.isPlaying) {
    playerStore.pauseStation()
    return
  }
  try {
    await playerStore.playStation(props.station)
  } catch {
    toastStore.showError('播放失败，请检查网络或电台源')
  }
}
</script>

<style scoped>
.station-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  cursor: pointer;
  outline: none;
}

.station-card:focus-visible {
  box-shadow: 0 0 0 4px var(--brand-weak);
}

.station-card.is-current {
  border-color: color-mix(in srgb, var(--brand) 45%, var(--line));
}

.station-card.is-dead {
  opacity: 0.55;
  filter: saturate(0.35);
}

.dead-chip {
  flex-shrink: 0;
  font-size: 10px;
  font-weight: 600;
  line-height: 1;
  padding: 3px 6px;
  border-radius: 999px;
  color: var(--danger);
  background: color-mix(in srgb, var(--danger) 12%, transparent);
}

.card-play {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 999px;
  background: var(--brand);
  color: #fff;
  transition: transform 0.16s ease, filter 0.16s ease;
}
html.dark .card-play {
  color: #06121f;
}
.card-play:hover:not(:disabled) {
  filter: brightness(1.08);
}
.card-play:active:not(:disabled) {
  transform: scale(0.92);
}
.card-play:disabled {
  background: var(--line-strong);
  color: var(--text-3);
  cursor: not-allowed;
}
html.dark .card-play:disabled {
  color: var(--text-3);
}

/* 播放中的三根跳动音柱 */
.eq {
  position: absolute;
  right: -3px;
  bottom: -3px;
  display: flex;
  align-items: flex-end;
  gap: 2px;
  height: 12px;
  padding: 2px 3px;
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
  height: 4px;
  animation-delay: 0s;
}
.eq i:nth-child(2) {
  height: 8px;
  animation-delay: 0.18s;
}
.eq i:nth-child(3) {
  height: 5px;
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

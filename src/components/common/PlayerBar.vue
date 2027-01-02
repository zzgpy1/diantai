<template>
  <div v-if="playerStore.currentStation" class="playerbar">
    <!-- 顶部 2px 进度细线：直播没有可控 seek，只做状态指示 -->
    <div class="progress-track" v-if="progressVisible">
      <div class="progress-fill" :style="{ width: progressPct + '%' }" />
    </div>

    <div class="page flex items-center gap-3 h-full">
      <!-- 封面 -->
      <div class="relative shrink-0">
        <img
          v-if="playerStore.currentStation.favicon && !imgBroken"
          :src="playerStore.currentStation.favicon"
          :alt="playerStore.currentStation.name"
          class="w-11 h-11 rounded-[12px] object-contain"
          :class="isLocalTvLogo ? 'bg-[#15181d]' : 'bg-white'"
          @error="imgBroken = true"
        />
        <div
          v-else
          class="w-11 h-11 rounded-[12px] cover-fallback"
          :style="{ backgroundImage: badgeGradient, fontSize: badgeFontSize }"
        >
          {{ badge.text }}
        </div>
        <span v-if="playerStore.isPlaying" class="playing-dot" />
      </div>

      <!-- 名称 / 状态 -->
      <div class="min-w-0 flex-1">
        <div class="flex items-center gap-2">
          <h4 class="text-[14px] font-semibold t1 truncate leading-tight">
            {{ playerStore.currentStation.name }}
          </h4>
          <span v-if="playerStore.isPlaying" class="live-chip">{{ t('player.live') }}</span>
        </div>
        <p class="text-[12px] t3 truncate leading-tight mt-[3px]">{{ subtitle }}</p>
      </div>

      <!-- 控制 -->
      <div class="flex items-center gap-1 shrink-0">
        <button class="icon-btn" :title="isFav ? t('action.unfavorite') : t('action.favorite')" @click="toggleFavorite">
          <HeartIcon
            class="w-[19px] h-[19px]"
            :class="isFav ? 'fill-current' : ''"
            :style="isFav ? 'color: var(--danger)' : ''"
          />
        </button>

        <button class="play-btn" :title="playerStore.isPlaying ? t('action.pause') : t('action.play')" @click="playerStore.togglePlayback">
          <PauseIcon v-if="playerStore.isPlaying" class="w-[19px] h-[19px]" />
          <PlayIcon v-else class="w-[19px] h-[19px]" />
        </button>

        <button class="icon-btn" :title="t('action.close')" @click="playerStore.stopStation">
          <XMarkIcon class="w-[19px] h-[19px]" />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePlayerStore } from '@/stores/player'
import { useFavoritesStore } from '@/stores/favorites'
import { PlayIcon, PauseIcon, HeartIcon, XMarkIcon } from '@heroicons/vue/24/outline'
import { generateStationIcon } from '@/utils/iconGenerator'

const playerStore = usePlayerStore()
const favoritesStore = useFavoritesStore()
const { t } = useI18n()
const imgBroken = ref(false)

const isFav = computed(() =>
  playerStore.currentStation
    ? favoritesStore.isFavorite(playerStore.currentStation.stationuuid)
    : false
)

const initial = computed(() => (playerStore.currentStation?.name || '?').charAt(0).toUpperCase())

// 兜底徽标：与列表卡片同一套生成规则，播放条和卡片不会一个蓝一个紫
const badge = computed(() => generateStationIcon(playerStore.currentStation?.name || ''))
const badgeGradient = computed(
  () => `linear-gradient(135deg, ${badge.value.from} 0%, ${badge.value.to} 100%)`
)
const badgeFontSize = computed(() => {
  const l = badge.value.text.length
  return l <= 2 ? '14px' : l <= 4 ? '11px' : '9px'
})

const isLocalTvLogo = computed(() =>
  (playerStore.currentStation?.favicon || '').includes('logos/tv/')
)
const subtitle = computed(() => {
  const s = playerStore.currentStation
  if (!s) return ''
  const place = s.country || s.state || ''
  return place ? `${place} · ${t('meta.listening')}` : t('meta.listening')
})

// 直播流的 duration 常为 Infinity / NaN，这种就不画进度
const progressVisible = computed(() => {
  const d = playerStore.duration
  return Number.isFinite(d) && d > 0
})
const progressPct = computed(() => {
  const d = playerStore.duration
  if (!Number.isFinite(d) || d <= 0) return 0
  return Math.min(100, Math.max(0, (playerStore.currentTime / d) * 100))
})

watch(
  () => playerStore.currentStation?.stationuuid,
  () => {
    imgBroken.value = false
  }
)

const toggleFavorite = () => {
  if (playerStore.currentStation) favoritesStore.toggleFavorite(playerStore.currentStation)
}
</script>

<style scoped>
.playerbar {
  position: fixed;
  z-index: 45;
  left: 0;
  right: 0;
  bottom: calc(60px + env(safe-area-inset-bottom, 0px));
  height: 64px;
  background: color-mix(in srgb, var(--bg-elev) 90%, transparent);
  backdrop-filter: saturate(180%) blur(20px);
  -webkit-backdrop-filter: saturate(180%) blur(20px);
  border-top: 1px solid var(--line);
}

@media (min-width: 768px) {
  .playerbar {
    left: 244px;
    right: 12px;
    bottom: 12px;
    height: 72px;
    border: 1px solid var(--line);
    border-radius: 18px;
    box-shadow: 0 10px 30px rgba(15, 20, 30, 0.12);
    overflow: hidden;
  }
}

.progress-track {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--line);
}
.progress-fill {
  height: 100%;
  background: var(--brand);
  transition: width 0.35s linear;
}

.playing-dot {
  position: absolute;
  right: -2px;
  bottom: -2px;
  width: 11px;
  height: 11px;
  border-radius: 999px;
  background: var(--ok);
  border: 2px solid var(--bg-elev);
  box-shadow: 0 0 0 0 rgba(52, 199, 89, 0.5);
  animation: pulse 1.8s ease-out infinite;
}
@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(52, 199, 89, 0.5);
  }
  70% {
    box-shadow: 0 0 0 7px rgba(52, 199, 89, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(52, 199, 89, 0);
  }
}

.play-btn {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 999px;
  background: var(--brand);
  color: #fff;
  transition: transform 0.16s ease, filter 0.16s ease;
}
html.dark .play-btn {
  color: #06121f;
}
.play-btn:hover {
  filter: brightness(1.06);
}
.play-btn:active {
  transform: scale(0.94);
}

.live-chip {
  flex-shrink: 0;
  font-size: 10px;
  font-weight: 600;
  line-height: 1;
  padding: 3px 6px;
  border-radius: 999px;
  color: var(--danger);
  background: color-mix(in srgb, var(--danger) 12%, transparent);
}
</style>

<template>
  <div
    class="ios-card p-4 transition-all cursor-pointer"
    :class="isDead ? 'opacity-55 saturate-50' : 'hover:shadow-lg'"
    @click="goToDetail"
  >
    <div class="flex items-center gap-4">
      <img
        v-if="station.favicon"
        :src="station.favicon"
        :alt="station.name"
        class="w-12 h-12 rounded-lg object-cover flex-shrink-0"
        @error="showFallback = true"
      />
      <div v-else class="w-12 h-12 rounded-lg bg-gradient-to-br from-ios-blue to-purple-500 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
        {{ station.name.charAt(0).toUpperCase() }}
      </div>

      <div class="flex-1 min-w-0">
        <div class="flex items-center gap-2 min-w-0">
          <h3 class="font-medium text-ios-dark-gray dark:text-dark-text truncate">{{ station.name }}</h3>
          <span
            v-if="isDead"
            class="shrink-0 text-[10px] px-1.5 py-0.5 rounded-full bg-ios-red/10 text-ios-red"
          >无响应</span>
        </div>
        <p class="text-sm text-ios-gray dark:text-dark-secondary truncate">{{ station.country }}</p>
        <div class="flex gap-1 mt-1">
          <span v-for="tag in tags.slice(0, 2)" :key="tag" class="text-xs px-2 py-0.5 bg-gray-100 dark:bg-dark-gray rounded-full text-ios-gray dark:text-dark-secondary">
            {{ tag }}
          </span>
        </div>
      </div>

      <div class="flex items-center gap-2">
        <button @click.stop="toggleFavorite" class="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-dark-gray">
          <HeartIcon class="w-5 h-5" :class="isFavorited ? 'text-ios-red fill-current' : 'text-ios-gray dark:text-dark-secondary'" />
        </button>
        <button
          @click.stop="handlePlay"
          :disabled="isDead"
          class="p-2 rounded-full transition-colors"
          :class="isDead ? 'bg-gray-300 dark:bg-dark-gray text-white/70 cursor-not-allowed' : 'bg-ios-blue text-white hover:bg-blue-600'"
          :title="isDead ? '该电台当前无响应' : '播放'"
        >
          <PlayIcon v-if="!isCurrentPlaying" class="w-4 h-4" />
          <PauseIcon v-else class="w-4 h-4" />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { usePlayerStore } from '@/stores/player'
import { useRadioStore } from '@/stores/radio'
import { useFavoritesStore } from '@/stores/favorites'
import { useToastStore } from '@/stores/toast'
import type { RadioStation } from '@/types/radio'
import { PlayIcon, PauseIcon, HeartIcon } from '@heroicons/vue/24/outline'

const props = defineProps<{ station: RadioStation }>()

const router = useRouter()
const playerStore = usePlayerStore()
const radioStore = useRadioStore()
const favoritesStore = useFavoritesStore()
const toastStore = useToastStore()
const showFallback = ref(false)

const tags = computed(() => {
  if (!props.station.tags) return []
  return props.station.tags.split(',').map(t => t.trim()).filter(Boolean)
})

const isFavorited = computed(() => favoritesStore.isFavorite(props.station.stationuuid))
const isCurrentPlaying = computed(() => 
  playerStore.currentStation?.stationuuid === props.station.stationuuid && playerStore.isPlaying
)
// 后台预检结果：dead 表示这条流当前连不上，标灰禁点
const probeStatus = computed(() => radioStore.getProbeStatus(props.station.stationuuid))
const isDead = computed(() => probeStatus.value === 'dead')

const goToDetail = () => {
  router.push(`/station/${props.station.stationuuid}`)
}

const toggleFavorite = () => {
  favoritesStore.toggleFavorite(props.station)
  toastStore.showInfo(isFavorited.value ? '已取消收藏' : '已添加收藏')
}

const handlePlay = async () => {
  if (isDead.value) {
    toastStore.showError('该电台当前无响应，换一个试试')
    return
  }
  if (isCurrentPlaying.value) {
    playerStore.pauseStation()
  } else {
    try {
      await playerStore.playStation(props.station)
    } catch (e) {
      toastStore.showError('播放失败，请检查网络或电台源')
    }
  }
}
</script>

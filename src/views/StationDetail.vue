<template>
  <div class="min-h-screen">
    <header class="page-head">
      <div class="page-head-inner">
        <BackButton />
        <h1 class="title-lg flex-1 truncate">{{ station ? station.name : '电台详情' }}</h1>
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
        <!-- 主卡 -->
        <div class="card p-5 md:p-6">
          <div class="flex items-center gap-4">
            <div class="relative shrink-0">
              <img
                v-if="station.favicon && !imgBroken"
                :src="station.favicon"
                :alt="station.name"
                class="w-[88px] h-[88px] rounded-[24px] object-contain shadow-lg"
                :class="isLocalTvLogo ? 'bg-[#15181d]' : 'bg-white'"
                @error="imgBroken = true"
              />
              <div
                v-else
                class="w-[88px] h-[88px] rounded-[24px] cover-fallback"
                :style="{ backgroundImage: badgeGradient, fontSize: badgeFontSize }"
              >
                {{ badge.text }}
              </div>
            </div>

            <div class="min-w-0 flex-1">
              <h1 class="text-[19px] font-bold t1 leading-tight truncate">{{ station.name }}</h1>
              <p class="text-[13px] t3 mt-1">{{ subtitle }}</p>
              <div class="flex flex-wrap gap-1.5 mt-2.5">
                <span v-if="probeStatus === 'dead'" class="tag" style="color: var(--danger); background: color-mix(in srgb, var(--danger) 12%, transparent)">
                  源无响应
                </span>
                <span v-if="probeStatus === 'ok'" class="tag" style="color: var(--ok); background: color-mix(in srgb, var(--ok) 14%, transparent)">
                  源可用
                </span>
              </div>
            </div>
          </div>

          <div class="flex items-center gap-2.5 mt-5">
            <button class="btn-primary flex-1" :disabled="probeStatus === 'dead'" @click="handlePlay">
              <PauseIcon v-if="isCurrentPlaying" class="w-[17px] h-[17px]" />
              <PlayIcon v-else class="w-[17px] h-[17px]" />
              {{ isCurrentPlaying ? '暂停' : '收听' }}
            </button>
            <button class="btn-ghost !px-5" @click="toggleFavorite">
              <HeartIcon
                class="w-[17px] h-[17px]"
                :class="isFavorited ? 'fill-current' : ''"
                :style="isFavorited ? 'color: var(--danger)' : ''"
              />
              {{ isFavorited ? '已收藏' : '收藏' }}
            </button>
          </div>
        </div>

        <!-- 信息 -->
        <div class="mt-3">
          <div class="set-group-label">电台信息</div>
          <div class="set-group">
            <div class="set-row">
              <span class="set-title">地区</span>
              <span class="text-[13px] t2">{{ station.country || '未知' }}{{ station.state ? ' · ' + station.state : '' }}</span>
            </div>
            <div class="set-row">
              <span class="set-title">分类</span>
              <span class="text-[13px] t2">{{ tagLabelList.length ? tagLabelList.join('、') : '综合' }}</span>
            </div>
            <div class="set-row">
              <span class="set-title">传输</span>
              <span class="text-[13px] t2">HLS 直播流</span>
            </div>
            <div class="set-row">
              <span class="set-title">码率</span>
              <span class="text-[13px] t2 tnum">{{ station.bitrate ? station.bitrate + ' kbps' : '自适应' }}</span>
            </div>
            <div class="set-row">
              <span class="set-title">语言</span>
              <span class="text-[13px] t2">{{ station.language || '中文' }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 找不到 -->
      <div v-else class="empty">
        <SignalSlashIcon class="w-9 h-9 mx-auto mb-3 t3" />
        <p class="text-[14px] font-medium t1">没有找到这个电台</p>
        <router-link to="/" class="btn-primary mt-4">回首页</router-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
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
    .map(t => t.trim())
    .filter(Boolean)
})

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

const tagLabelList = computed(() =>
  tags.value.map(t => TAG_LABELS[t] || t)
)

const subtitle = computed(() => {
  const s = station.value
  if (!s) return ''
  const bits: string[] = []
  if (s.country) bits.push(s.country)
  if (tagLabelList.value.length) bits.push(tagLabelList.value[0])
  return bits.join(' · ') || '直播电台'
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
    toastStore.showError('播放失败，请稍后再试')
  }
}

const toggleFavorite = () => {
  if (!station.value) return
  favoritesStore.toggleFavorite(station.value)
  toastStore.showInfo(isFavorited.value ? '已取消收藏' : '已添加到收藏')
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
      document.title = `${result.name} · 国内电台`
    }
  } catch {
    toastStore.showError('加载电台详情失败')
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
</style>

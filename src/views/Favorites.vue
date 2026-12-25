<template>
  <div class="min-h-screen">
    <header class="page-head">
      <div class="page-head-inner">
        <BackButton />
        <h1 class="title-lg flex-1 truncate">我的收藏</h1>
        <button
          v-if="favorites.length > 0"
          class="text-[13px] font-medium"
          style="color: var(--danger)"
          @click="clearAll"
        >
          清空
        </button>
      </div>
    </header>

    <div class="page py-4 md:py-6">
      <!-- 空态 -->
      <div v-if="favorites.length === 0" class="empty">
        <div class="empty-icon">
          <HeartIcon class="w-8 h-8" />
        </div>
        <h3 class="text-[15px] font-semibold t1 mt-4">还没有收藏</h3>
        <p class="text-[12.5px] t3 mt-1.5">听到喜欢的台，点一下心形就在这了</p>
        <router-link to="/" class="btn-primary mt-5">去听电台</router-link>
      </div>

      <template v-else>
        <p class="text-[12px] t3 mb-2.5 tnum">{{ favorites.length }} 个电台</p>
        <div class="grid gap-2.5 md:grid-cols-2">
          <StationCard
            v-for="fav in favorites"
            :key="fav.stationuuid"
            :station="convertToStation(fav)"
          />
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useFavoritesStore } from '@/stores/favorites'
import { useToastStore } from '@/stores/toast'
import type { RadioStation, FavoriteStation } from '@/types/radio'
import BackButton from '@/components/common/BackButton.vue'
import StationCard from '@/components/common/StationCard.vue'
import { HeartIcon } from '@heroicons/vue/24/outline'

const favoritesStore = useFavoritesStore()
const toastStore = useToastStore()

const favorites = computed(() => favoritesStore.favorites)

const convertToStation = (fav: FavoriteStation): RadioStation => {
  return {
    stationuuid: fav.stationuuid,
    name: fav.name,
    url: fav.url,
    url_resolved: fav.url,
    homepage: '',
    favicon: fav.favicon,
    tags: '',
    country: fav.country,
    countrycode: '',
    state: '',
    language: '',
    languagecodes: '',
    votes: 0,
    codec: '',
    bitrate: 0,
    hls: 0,
    lastcheckok: 0,
    clickcount: 0,
    clicktrend: 0,
    geo_lat: null,
    geo_long: null
  }
}

const clearAll = () => {
  if (confirm('确定要清空所有收藏吗？')) {
    favoritesStore.clearFavorites()
    toastStore.showInfo('已清空收藏')
  }
}
</script>

<style scoped>
.empty {
  padding: 64px 16px;
  text-align: center;
}
.empty-icon {
  display: grid;
  place-items: center;
  width: 64px;
  height: 64px;
  margin-inline: auto;
  border-radius: 20px;
  color: var(--text-3);
  background: var(--card);
  border: 1px solid var(--line);
}
</style>

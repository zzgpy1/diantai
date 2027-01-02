<template>
  <div class="min-h-screen">
    <header class="page-head">
      <div class="page-head-inner">
        <BackButton />
        <h1 class="title-lg flex-1 truncate">{{ $t('search.title') }}</h1>
      </div>
    </header>

    <div class="page py-4 md:py-6">
      <!-- 搜索框 -->
      <div class="relative">
        <MagnifyingGlassIcon
          class="absolute left-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] pointer-events-none t3"
        />
        <input
          v-model="searchQuery"
          type="search"
          :placeholder="$t('search.placeholder')"
          class="field"
          autofocus
          autocomplete="off"
          enterkeyhint="search"
        />
        <button
          v-if="searchQuery"
          class="absolute right-3 top-1/2 -translate-y-1/2 icon-btn !w-7 !h-7"
          :title="$t('action.clear')"
          @click="clearQuery"
        >
          <XMarkIcon class="w-4 h-4" />
        </button>
      </div>

      <!-- 空态：还没输入 -->
      <div v-if="!searchQuery.trim() && !isSearching" class="empty">
        <MagnifyingGlassIcon class="w-9 h-9 mx-auto mb-3 t3" />
        <p class="text-[14px] font-medium t1">{{ $t('search.placeholder') }}</p>
        <p class="text-[12px] t3 mt-1">{{ $t('search.hint') }}</p>
      </div>

      <!-- 加载 -->
      <div v-else-if="isSearching" class="mt-4 grid gap-2.5 md:grid-cols-2">
        <div v-for="i in 6" :key="i" class="card flex items-center gap-3 p-3">
          <div class="skeleton w-[46px] h-[46px] rounded-[13px]" />
          <div class="flex-1 space-y-2">
            <div class="skeleton h-3 w-2/3" />
            <div class="skeleton h-2.5 w-1/3" />
          </div>
        </div>
      </div>

      <!-- 无结果 -->
      <div
        v-else-if="radioStore.filteredStations.length === 0 && searchQuery"
        class="empty"
      >
        <SignalSlashIcon class="w-9 h-9 mx-auto mb-3 t3" />
        <p class="text-[14px] font-medium t1">{{ $t('search.notFound', { q: searchQuery }) }}</p>
        <p class="text-[12px] t3 mt-1">{{ $t('search.empty') }}</p>
      </div>

      <!-- 结果 -->
      <section v-else class="mt-4">
        <p class="text-[12px] t3 mb-2.5 tnum">
          {{ $t('search.found', { n: radioStore.filteredStations.length }) }}
        </p>
        <div class="grid gap-2.5 md:grid-cols-2">
          <StationCard
            v-for="station in radioStore.filteredStations"
            :key="station.stationuuid"
            :station="station"
          />
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRadioStore } from '@/stores/radio'
import { useToastStore } from '@/stores/toast'
import BackButton from '@/components/common/BackButton.vue'
import StationCard from '@/components/common/StationCard.vue'
import { MagnifyingGlassIcon, XMarkIcon, SignalSlashIcon } from '@heroicons/vue/24/outline'

const radioStore = useRadioStore()
const toastStore = useToastStore()
const { t } = useI18n()

const searchQuery = ref('')
const isSearching = ref(false)

let abortController: AbortController | null = null

const onSearch = async () => {
  if (abortController) {
    abortController.abort()
    abortController = null
  }

  if (!searchQuery.value.trim()) {
    radioStore.stations = []
    return
  }

  isSearching.value = true
  abortController = new AbortController()
  radioStore.searchQuery = searchQuery.value
  radioStore.selectedCountry = 'CN'
  radioStore.selectedLanguage = ''

  try {
    await radioStore.searchStations(undefined, abortController.signal)
  } catch (err) {
    if ((err as Error).name === 'AbortError') {
      console.log('搜索已取消')
    } else {
      console.error('搜索失败', err)
      toastStore.showError(t('search.failedRetry'))
    }
  } finally {
    isSearching.value = false
    abortController = null
  }
}

const clearQuery = () => {
  searchQuery.value = ''
  radioStore.stations = []
}

let debounceTimer: ReturnType<typeof setTimeout> | null = null
watch(searchQuery, () => {
  if (debounceTimer) clearTimeout(debounceTimer)
  debounceTimer = setTimeout(onSearch, 420)
})

onBeforeUnmount(() => {
  if (abortController) abortController.abort()
  if (debounceTimer) clearTimeout(debounceTimer)
})
</script>

<style scoped>
.empty {
  padding: 56px 16px;
  text-align: center;
}
input[type='search']::-webkit-search-cancel-button {
  display: none;
}
</style>

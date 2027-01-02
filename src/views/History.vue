<template>
  <div class="min-h-screen">
    <header class="page-head">
      <div class="page-head-inner">
        <BackButton />
        <h1 class="title-lg flex-1 truncate">{{ t('history.title') }}</h1>
        <button
          v-if="history.length > 0"
          class="text-[13px] font-medium"
          style="color: var(--danger)"
          @click="clearAll"
        >
          {{ t('action.clearAll') }}
        </button>
      </div>
    </header>

    <div class="page py-4 md:py-6">
      <div v-if="history.length === 0" class="empty">
        <div class="empty-icon">
          <ClockIcon class="w-8 h-8" />
        </div>
        <h3 class="text-[15px] font-semibold t1 mt-4">{{ t('history.empty') }}</h3>
        <p class="text-[12.5px] t3 mt-1.5">{{ t('history.emptyHint') }}</p>
        <router-link to="/" class="btn-primary mt-5">{{ t('history.goListen') }}</router-link>
      </div>

      <template v-else>
        <section v-for="group in groupedHistory" :key="group.date" class="mb-5 last:mb-0">
          <div class="flex items-center gap-2 mb-2">
            <h3 class="section-label">{{ group.date }}</h3>
            <span class="text-[11px] t3 tnum">{{ group.items.length }}</span>
            <span class="flex-1 h-px" style="background: var(--line)" />
          </div>
          <div class="grid gap-2.5 md:grid-cols-2">
            <StationCard
              v-for="item in group.items"
              :key="item.timestamp"
              :station="item.station"
            />
          </div>
        </section>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useHistoryStore } from '@/stores/history'
import { useToastStore } from '@/stores/toast'
import BackButton from '@/components/common/BackButton.vue'
import StationCard from '@/components/common/StationCard.vue'
import { ClockIcon } from '@heroicons/vue/24/outline'

const historyStore = useHistoryStore()
const toastStore = useToastStore()
const { t, locale } = useI18n()

const history = computed(() => historyStore.history)

const groupedHistory = computed(() => {
  const groups: { date: string; items: any[] }[] = []
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)

  for (const item of history.value) {
    const date = new Date(item.timestamp)
    let label = date.toLocaleDateString(locale.value === 'en' ? 'en-US' : 'zh-CN')

    if (date.toDateString() === today.toDateString()) {
      label = t('history.today')
    } else if (date.toDateString() === yesterday.toDateString()) {
      label = t('history.yesterday')
    }

    const existing = groups.find(g => g.date === label)
    if (existing) {
      existing.items.push(item)
    } else {
      groups.push({ date: label, items: [item] })
    }
  }

  return groups
})

const clearAll = () => {
  if (confirm(t('history.confirmClear'))) {
    historyStore.clearHistory()
    toastStore.showInfo(t('history.cleared'))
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

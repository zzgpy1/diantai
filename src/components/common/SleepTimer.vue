<template>
  <div class="set-row">
    <!-- 设置页里的一行：与其它设置项同一口径 -->
    <div class="min-w-0">
      <h3 class="set-title">{{ t('settings.sleepTimer') }}</h3>
      <p class="set-sub tnum" :style="hasActiveTimer ? 'color: var(--brand)' : ''">
        {{ hasActiveTimer ? t('sleep.remaining', { time: remainingText }) : t('settings.notSet') }}
      </p>
    </div>
    <button class="pill" @click="showDialog = true">
      <ClockIcon class="w-[14px] h-[14px]" />
      {{ hasActiveTimer ? t('sleep.change') : t('settings.set') }}
    </button>

    <!-- 弹层 -->
    <Teleport to="body">
      <div
        v-if="showDialog"
        class="fixed inset-0 z-[60] flex items-end md:items-center justify-center p-0 md:p-4"
        style="background: rgba(0, 0, 0, 0.42)"
        @click.self="showDialog = false"
      >
        <div class="sheet card w-full md:max-w-[380px] p-5">
          <div class="flex items-center justify-between mb-4">
            <h3 class="title-lg">{{ t('settings.sleepTimer') }}</h3>
            <button class="icon-btn" @click="showDialog = false">
              <XMarkIcon class="w-[18px] h-[18px]" />
            </button>
          </div>

          <div
            v-if="hasActiveTimer"
            class="flex items-center justify-between px-3 py-2.5 rounded-[12px] mb-4"
            style="background: var(--brand-weak)"
          >
            <span class="text-[13px] font-medium" style="color: var(--brand)">{{ t('sleep.timerActive') }}</span>
            <span class="text-[13px] font-semibold tnum" style="color: var(--brand)">{{ remainingText }}</span>
          </div>

          <div class="grid grid-cols-3 gap-2 mb-3">
            <button
              v-for="opt in timerOptions"
              :key="opt"
              class="chip-btn"
              @click="setTimer(opt)"
            >
              <span class="text-[17px] font-semibold tnum t1">{{ opt }}</span>
              <span class="text-[10px] t3">{{ t('sleep.minutes') }}</span>
            </button>
          </div>

          <div class="flex gap-2">
            <input
              v-model.number="customMinutes"
              type="number"
              min="1"
              max="480"
              :placeholder="t('sleep.customPlaceholder')"
              class="flex-1 h-11 px-3 rounded-[12px] text-[14px] outline-none"
              style="background: var(--card-2); border: 1px solid var(--line); color: var(--text)"
            />
            <button
              class="btn-primary !h-11 !px-5 !text-[14px]"
              :disabled="!customMinutes || customMinutes < 1"
              @click="setTimer(customMinutes)"
            >
              {{ t('sleep.start') }}
            </button>
          </div>

          <button
            v-if="hasActiveTimer"
            class="w-full h-11 mt-3 rounded-[12px] text-[14px] font-medium"
            style="color: var(--danger); border: 1px solid color-mix(in srgb, var(--danger) 35%, transparent)"
            @click="cancelTimer"
          >
            {{ t('sleep.cancel') }}
          </button>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePlayerStore } from '@/stores/player'
import { XMarkIcon, ClockIcon } from '@heroicons/vue/24/outline'

const playerStore = usePlayerStore()
const { t } = useI18n()
const showDialog = ref(false)
const customMinutes = ref(30)

const timerOptions = [15, 30, 45, 60, 90, 120]
const hasActiveTimer = computed(() => playerStore.sleepTimer !== null)
const remainingText = computed(() => {
  const mins = Math.floor(playerStore.sleepTimerRemaining || 0)
  const secs = Math.round(((playerStore.sleepTimerRemaining || 0) % 1) * 60)
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
})

const setTimer = (minutes: number) => {
  if (minutes > 0) {
    playerStore.setSleepTimer(minutes)
    showDialog.value = false
  }
}

const cancelTimer = () => {
  playerStore.clearSleepTimer()
  showDialog.value = false
}
</script>

<style scoped>
.sheet {
  border-radius: 22px 22px 0 0;
  padding-bottom: calc(20px + env(safe-area-inset-bottom, 0px));
}
@media (min-width: 768px) {
  .sheet {
    border-radius: 22px;
  }
}

.chip-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1px;
  padding: 10px 0;
  border-radius: 12px;
  background: var(--card-2);
  border: 1px solid var(--line);
  transition: all 0.16s ease;
}
.chip-btn:hover {
  border-color: var(--brand);
  color: var(--brand);
}
.chip-btn:active {
  transform: scale(0.97);
}
</style>

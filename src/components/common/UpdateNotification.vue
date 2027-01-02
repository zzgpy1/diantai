<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition-all duration-250 ease-out"
      enter-from-class="opacity-0 translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition-all duration-200 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 translate-y-2"
    >
      <div v-if="visible" class="update-pop">
        <div class="card p-4">
          <div class="flex items-start gap-3">
            <div class="upd-icon">
              <ArrowPathIcon class="w-[18px] h-[18px]" :class="{ 'animate-spin': busy }" />
            </div>
            <div class="flex-1 min-w-0">
              <h4 class="text-[14px] font-semibold t1">{{ title }}</h4>
              <p class="text-[12px] t3 mt-0.5">{{ subtitle }}</p>
            </div>
            <button class="icon-btn !w-7 !h-7" @click="dismiss">
              <XMarkIcon class="w-4 h-4" />
            </button>
          </div>

          <!-- 下载进度 -->
          <div v-if="busy" class="upd-bar mt-3">
            <div
              class="upd-bar-fill"
              :class="{ 'is-indeterminate': !percent }"
              :style="percent ? { width: percent + '%' } : undefined"
            />
          </div>
          <div v-if="busy" class="upd-meta mt-1.5">
            <span>{{ sizeText }}</span>
            <span v-if="percent">{{ percent }}%</span>
          </div>

          <button
            class="btn-primary w-full mt-3 !h-10 !text-[13.5px]"
            :disabled="busy"
            @click="onAction"
          >
            {{ actionText }}
          </button>
          <button
            v-if="updateState.phase === 'error'"
            class="btn-ghost w-full mt-2 !h-9 !text-[12.5px]"
            @click="openRelease"
          >
            {{ t('update.browserDownload') }}
          </button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowPathIcon, XMarkIcon } from '@heroicons/vue/24/outline'
import {
  updateState,
  refreshUpdate,
  startUpdate,
  isUpdating,
  autoCheckOnBoot
} from '@/services/appUpdater'

const { t } = useI18n()

const DISMISS_KEY = 'updateDismissedVersion'
const dismissed = ref<string>(localStorage.getItem(DISMISS_KEY) || '')
const visible = ref(false)
let timer: ReturnType<typeof setTimeout> | null = null

const busy = computed(() => isUpdating())
const percent = computed(() => updateState.percent)

const mb = (n: number) => (n / 1048576).toFixed(1)
const sizeText = computed(() => {
  const { received, total } = updateState
  if (!received && !total) return t('update.connecting')
  if (total) return t('update.mbOf', { done: mb(received), total: mb(total) })
  return t('update.mbDone', { done: mb(received) })
})

const title = computed(() => {
  if (updateState.phase === 'error') return t('update.failed')
  if (updateState.phase === 'installing') return t('update.ready')
  if (busy.value) return t('update.downloading')
  return t('update.available')
})
const subtitle = computed(() => {
  const v = updateState.latest?.version || ''
  if (updateState.phase === 'error')
    return updateState.message || t('update.retryInSettings')
  if (updateState.phase === 'installing')
    return `v${v} ${updateState.message || t('update.openingInstaller')}`
  if (updateState.phase === 'downloading')
    return percent.value > 0
      ? t('update.subDownloading', { v, p: percent.value })
      : t('update.subPreparing', { v })
  return t('update.subAvailable', { v })
})
const actionText = computed(() => {
  if (updateState.phase === 'error') return t('update.retry')
  if (busy.value) return t('update.downloadingShort')
  return t('update.updateNow')
})

const dismiss = () => {
  visible.value = false
  if (updateState.latest?.version) {
    dismissed.value = updateState.latest.version
    localStorage.setItem(DISMISS_KEY, dismissed.value)
  }
}

const onAction = async () => {
  if (busy.value) return
  if (updateState.phase === 'available') {
    await startUpdate()
    return
  }
  await refreshUpdate()
  if (updateState.phase === 'available') await startUpdate()
}

/** 兜底出口：直接开浏览器到 Release 页，系统浏览器走系统网络，不受应用内下载器影响 */
const openRelease = async () => {
  const ver = updateState.latest?.version
  const target = ver
    ? `https://github.com/zzgpy1/diantai/releases/tag/v${ver}`
    : 'https://github.com/zzgpy1/diantai/releases/latest'
  try {
    if (window.electronAPI?.openExternal) await window.electronAPI.openExternal(target)
    else window.open(target, '_blank', 'noopener')
  } catch {
    window.open(target, '_blank', 'noopener')
  }
}

// 一出现新版本就弹，已忽略过的版本不再打扰
watch(
  () => updateState.phase,
  (phase) => {
    if (phase !== 'available') return
    const v = updateState.latest?.version || ''
    if (!v || v === dismissed.value) return
    visible.value = true
  }
)

onMounted(() => {
  autoCheckOnBoot(5000)
  // 10 分钟后复查一次，别只靠启动那一次
  timer = setTimeout(() => {
    void refreshUpdate(true)
  }, 10 * 60 * 1000)
})

onUnmounted(() => {
  if (timer) clearTimeout(timer)
})
</script>

<style scoped>
.update-pop {
  position: fixed;
  z-index: 55;
  left: 16px;
  right: 16px;
  bottom: calc(150px + env(safe-area-inset-bottom, 0px));
}
@media (min-width: 768px) {
  .update-pop {
    left: auto;
    right: 28px;
    bottom: 92px;
    width: 340px;
  }
}
.upd-icon {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 11px;
  flex-shrink: 0;
  color: var(--brand);
  background: var(--brand-weak);
}
.upd-bar {
  height: 4px;
  border-radius: 999px;
  background: var(--line);
  overflow: hidden;
}
.upd-bar-fill {
  height: 100%;
  border-radius: 999px;
  background: var(--brand);
  transition: width 0.3s ease;
}
/* 拿不到总长度时（分块传输）做一条来回滚动的指示条，别让界面看起来像卡死 */
.upd-bar-fill.is-indeterminate {
  width: 40%;
  animation: upd-slide 1.1s ease-in-out infinite;
}
@keyframes upd-slide {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(250%);
  }
}
.upd-meta {
  display: flex;
  justify-content: space-between;
  font-size: 11.5px;
  color: var(--t3, #9ca3af);
}
</style>

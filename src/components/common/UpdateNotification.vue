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
          <div v-if="busy && percent > 0" class="upd-bar mt-3">
            <div class="upd-bar-fill" :style="{ width: percent + '%' }" />
          </div>

          <button
            class="btn-primary w-full mt-3 !h-10 !text-[13.5px]"
            :disabled="busy"
            @click="onAction"
          >
            {{ actionText }}
          </button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { ArrowPathIcon, XMarkIcon } from '@heroicons/vue/24/outline'
import {
  updateState,
  refreshUpdate,
  startUpdate,
  isUpdating,
  autoCheckOnBoot
} from '@/services/appUpdater'

const DISMISS_KEY = 'updateDismissedVersion'
const dismissed = ref<string>(localStorage.getItem(DISMISS_KEY) || '')
const visible = ref(false)
let timer: ReturnType<typeof setTimeout> | null = null

const busy = computed(() => isUpdating())
const percent = computed(() => updateState.percent)

const title = computed(() => {
  if (updateState.phase === 'error') return '更新失败'
  if (updateState.phase === 'installing') return '安装包已就绪'
  if (busy.value) return '正在下载更新'
  return '发现新版本'
})
const subtitle = computed(() => {
  const v = updateState.latest?.version || ''
  if (updateState.phase === 'error') return updateState.message || '可以到设置里重试'
  if (updateState.phase === 'installing') return `v${v} ${updateState.message || '正在打开安装程序'}`
  if (updateState.phase === 'downloading')
    return percent.value > 0 ? `v${v} 正在下载 ${percent.value}%` : `v${v} 正在准备下载…`
  return `v${v} 已在应用内提供，直接下载安装`
})
const actionText = computed(() => {
  if (updateState.phase === 'error') return '重试'
  if (busy.value) return '下载中…'
  return '立即更新'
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
</style>

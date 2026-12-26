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
              <ArrowPathIcon class="w-[18px] h-[18px]" :class="{ 'animate-spin': downloading }" />
            </div>
            <div class="flex-1 min-w-0">
              <h4 class="text-[14px] font-semibold t1">
                {{ title }}
              </h4>
              <p class="text-[12px] t3 mt-0.5">{{ subtitle }}</p>
            </div>
            <button class="icon-btn !w-7 !h-7" @click="visible = false">
              <XMarkIcon class="w-4 h-4" />
            </button>
          </div>

          <!-- 下载进度 -->
          <div v-if="downloading && percent > 0" class="upd-bar mt-3">
            <div class="upd-bar-fill" :style="{ width: percent + '%' }" />
          </div>

          <button class="btn-primary w-full mt-3 !h-10 !text-[13.5px]" @click="onAction">
            {{ actionText }}
          </button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { ArrowPathIcon, XMarkIcon } from '@heroicons/vue/24/outline'
import { platform } from '@/utils/platform'
import { fetchLatestRelease, openDownload, type ReleaseInfo } from '@/services/versionCheck'

const visible = ref(false)
const downloading = ref(false)
const ready = ref(false)
const failed = ref(false)
const percent = ref(0)
const version = ref('')
const errorMsg = ref('')
const fallback = ref<ReleaseInfo | null>(null)
const cleanups: Array<() => void> = []

const title = computed(() => (failed.value ? '自动更新失败' : ready.value ? '新版本已就绪' : '发现新版本'))
const subtitle = computed(() => {
  if (failed.value) return '可手动下载安装包覆盖安装'
  if (ready.value) return `v${version.value} 已下载完成，重启即可完成安装`
  if (downloading.value) return percent.value > 0 ? `正在下载 ${percent.value}%` : '正在准备下载…'
  return version.value ? `v${version.value} 正在下载` : '正在获取版本信息'
})
const actionText = computed(() => {
  if (failed.value) return '手动下载'
  if (ready.value) return '立即重启安装'
  return '后台下载中，点此手动下载'
})

const onAction = async () => {
  if (ready.value && platform.isDesktop() && window.electronAPI) {
    await window.electronAPI.installUpdate()
    return
  }
  const info = fallback.value || (await fetchLatestRelease())
  if (!info) return
  fallback.value = info
  if (platform.isDesktop() && window.electronAPI) {
    await window.electronAPI.openExternal(info.exeUrl || info.pageUrl)
  } else {
    await openDownload(info)
  }
}

onMounted(() => {
  if (!platform.isDesktop() || !window.electronAPI) return
  const api = window.electronAPI

  cleanups.push(
    api.onUpdateAvailable((p) => {
      visible.value = true
      failed.value = false
      downloading.value = true
      version.value = p?.version || ''
    })
  )
  cleanups.push(
    api.onUpdateProgress((p) => {
      visible.value = true
      downloading.value = true
      percent.value = p?.percent || 0
    })
  )
  cleanups.push(
    api.onUpdateDownloaded((p) => {
      visible.value = true
      downloading.value = false
      ready.value = true
      failed.value = false
      version.value = p?.version || version.value
      percent.value = 100
    })
  )
  cleanups.push(
    api.onUpdateError((p) => {
      // 静默失败最坑，这里明确告诉用户，并给手动下载出口
      failed.value = true
      downloading.value = false
      errorMsg.value = p?.message || ''
      console.warn('[更新] 自动更新失败:', errorMsg.value)
      visible.value = true
    })
  )
})

onUnmounted(() => cleanups.forEach((fn) => fn()))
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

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
      <div v-if="showUpdate" class="update-pop">
        <div class="card p-4">
          <div class="flex items-start gap-3">
            <div class="upd-icon">
              <ArrowPathIcon class="w-[18px] h-[18px]" />
            </div>
            <div class="flex-1 min-w-0">
              <h4 class="text-[14px] font-semibold t1">发现新版本</h4>
              <p class="text-[12px] t3 mt-0.5">下载完成后自动安装</p>
            </div>
            <button class="icon-btn !w-7 !h-7" @click="showUpdate = false">
              <XMarkIcon class="w-4 h-4" />
            </button>
          </div>
          <button class="btn-primary w-full mt-3 !h-10 !text-[13.5px]" @click="updateNow">
            立即更新
          </button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ArrowPathIcon, XMarkIcon } from '@heroicons/vue/24/outline'
import { platform } from '@/utils/platform'

const showUpdate = ref(false)

const checkForUpdates = () => {
  if (platform.isDesktop() && window.electronAPI) {
    window.electronAPI.onUpdateAvailable(() => {
      showUpdate.value = true
    })
    window.electronAPI.onUpdateDownloaded(() => {
      showUpdate.value = true
    })
  }
}

const updateNow = () => {
  if (platform.isDesktop() && window.electronAPI) {
    window.electronAPI.installUpdate()
  }
}

onMounted(checkForUpdates)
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
</style>

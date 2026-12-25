<template>
  <Teleport to="body">
    <div class="toast-wrap">
      <TransitionGroup name="toast" tag="div" class="flex flex-col items-center md:items-end gap-2">
        <div v-for="toast in toastStore.toasts" :key="toast.id" class="toast card">
          <component :is="getIcon(toast.type)" class="w-[16px] h-[16px] shrink-0" :style="{ color: tone(toast.type) }" />
          <span class="text-[13px] font-medium t1 flex-1 leading-snug">{{ toast.message }}</span>
          <button class="icon-btn !w-6 !h-6 shrink-0" @click="toastStore.removeToast(toast.id)">
            <XMarkIcon class="w-3.5 h-3.5" />
          </button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { useToastStore } from '@/stores/toast'
import {
  CheckCircleIcon,
  XCircleIcon,
  InformationCircleIcon,
  ExclamationTriangleIcon,
  XMarkIcon
} from '@heroicons/vue/24/outline'

const toastStore = useToastStore()

const tone = (type: string) => {
  switch (type) {
    case 'success':
      return 'var(--ok)'
    case 'error':
      return 'var(--danger)'
    case 'warning':
      return 'var(--warn)'
    default:
      return 'var(--brand)'
  }
}

const getIcon = (type: string) => {
  switch (type) {
    case 'success':
      return CheckCircleIcon
    case 'error':
      return XCircleIcon
    case 'warning':
      return ExclamationTriangleIcon
    default:
      return InformationCircleIcon
  }
}
</script>

<style scoped>
.toast-wrap {
  position: fixed;
  top: calc(10px + env(safe-area-inset-top, 0px));
  left: 0;
  right: 0;
  z-index: 70;
  padding-inline: 16px;
  pointer-events: none;
  display: flex;
  justify-content: center;
}
@media (min-width: 768px) {
  .toast-wrap {
    left: auto;
    right: 24px;
    top: 20px;
    padding-inline: 0;
    justify-content: flex-end;
  }
}

.toast {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  max-width: 360px;
  padding: 11px 10px 11px 14px;
  pointer-events: auto;
  box-shadow: var(--shadow-pop);
}

.toast-enter-active {
  transition: all 0.24s cubic-bezier(0.2, 0.9, 0.3, 1);
}
.toast-leave-active {
  transition: all 0.16s ease;
  position: absolute;
}
.toast-enter-from {
  opacity: 0;
  transform: translateY(-10px) scale(0.97);
}
.toast-leave-to {
  opacity: 0;
  transform: translateY(-6px) scale(0.98);
}
.toast-move {
  transition: transform 0.24s ease;
}
</style>

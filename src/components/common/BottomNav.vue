<template>
  <!-- 手机底栏：与桌面侧栏同一份 navItems、同一套间距与图标尺寸 -->
  <nav
    class="md:hidden fixed bottom-0 left-0 right-0 z-40 safe-b"
    style="background: color-mix(in srgb, var(--bg-elev) 88%, transparent); border-top: 1px solid var(--line); backdrop-filter: saturate(180%) blur(18px); -webkit-backdrop-filter: saturate(180%) blur(18px)"
  >
    <div class="flex items-stretch justify-around h-[60px] px-2">
      <router-link
        v-for="item in navItems"
        :key="item.path"
        :to="item.path"
        class="relative flex flex-col items-center justify-center gap-[3px] flex-1 rounded-[12px] transition-colors"
        :style="isActive(item.path) ? 'color: var(--brand)' : 'color: var(--text-3)'"
      >
        <component :is="item.icon" class="w-[21px] h-[21px]" />
        <span class="text-[10px] font-medium leading-none">{{ item.label }}</span>
      </router-link>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import {
  HomeIcon,
  MagnifyingGlassIcon,
  HeartIcon,
  ClockIcon,
  Cog6ToothIcon
} from '@heroicons/vue/24/outline'

const route = useRoute()
const { t } = useI18n()

const navItems = computed(() => [
  { path: '/', label: t('nav.home'), icon: HomeIcon },
  { path: '/search', label: t('nav.search'), icon: MagnifyingGlassIcon },
  { path: '/favorites', label: t('nav.favorites'), icon: HeartIcon },
  { path: '/history', label: t('nav.history'), icon: ClockIcon },
  { path: '/settings', label: t('nav.settings'), icon: Cog6ToothIcon }
])

const isActive = (path: string) => {
  if (path === '/') return route.path === '/' || route.path.startsWith('/station')
  return route.path === path
}
</script>

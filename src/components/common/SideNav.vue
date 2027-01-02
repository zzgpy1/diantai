<template>
  <!-- 桌面侧栏：只在 ≥768px 出现，口径与手机底栏完全一致（同一份 navItems） -->
  <aside
    class="hidden md:flex fixed inset-y-0 left-0 z-40 w-[232px] flex-col px-3 py-5"
    style="background: var(--bg-elev); border-right: 1px solid var(--line)"
  >
    <!-- 品牌 -->
    <router-link to="/" class="flex items-center gap-3 px-3 mb-7 select-none">
      <div class="w-9 h-9 rounded-[11px] grid place-items-center cover-fallback shrink-0">
        <SignalIcon class="w-5 h-5" />
      </div>
      <div class="leading-tight">
        <div class="text-[15px] font-bold t1">{{ t('brand.app') }}</div>
        <div class="text-[10px] font-semibold tracking-[0.14em] t3">{{ t('brand.tagline') }}</div>
      </div>
    </router-link>

    <!-- 导航 -->
    <nav class="flex flex-col gap-1">
      <router-link
        v-for="item in navItems"
        :key="item.path"
        :to="item.path"
        class="nav-item"
        :class="{ 'nav-item-on': isActive(item.path) }"
      >
        <component :is="item.icon" class="w-[19px] h-[19px] shrink-0" />
        <span>{{ item.label }}</span>
        <span
          v-if="isActive(item.path)"
          class="ml-auto w-1.5 h-1.5 rounded-full"
          style="background: var(--brand)"
        />
      </router-link>
    </nav>

    <div class="flex-1" />

    <!-- 底部：主题 + 版本 -->
    <div class="px-1 pt-4" style="border-top: 1px solid var(--line)">
      <button class="nav-item w-full" @click="toggleTheme">
        <MoonIcon v-if="!isDark" class="w-[19px] h-[19px]" />
        <SunIcon v-else class="w-[19px] h-[19px]" />
        <span>{{ isDark ? t('action.lightMode') : t('action.darkMode') }}</span>
      </button>
      <div class="px-3 pt-2 text-[11px] t3 tnum">v{{ version }}</div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useSettingsStore } from '@/stores/settings'
import {
  HomeIcon,
  MagnifyingGlassIcon,
  HeartIcon,
  ClockIcon,
  Cog6ToothIcon,
  SignalIcon,
  MoonIcon,
  SunIcon
} from '@heroicons/vue/24/outline'
import pkg from '@/../package.json'

const route = useRoute()
const settingsStore = useSettingsStore()
const { t } = useI18n()

const version = pkg.version
const isDark = computed(() => settingsStore.theme === 'dark')

const navItems = computed(() => [
  { path: '/', label: t('nav.home'), icon: HomeIcon },
  { path: '/search', label: t('nav.search'), icon: MagnifyingGlassIcon },
  { path: '/favorites', label: t('nav.favorites'), icon: HeartIcon },
  { path: '/history', label: t('nav.history'), icon: ClockIcon },
  { path: '/settings', label: t('nav.settings'), icon: Cog6ToothIcon }
])

// 电台详情页归到「首页」这一组高亮，避免侧栏全灭
const isActive = (path: string) => {
  if (path === '/') return route.path === '/' || route.path.startsWith('/station')
  return route.path === path
}

const toggleTheme = () => settingsStore.toggleTheme()
</script>

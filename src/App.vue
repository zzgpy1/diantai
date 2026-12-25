<template>
  <div class="app-shell">
    <!-- 桌面：左侧导航 -->
    <SideNav />

    <!-- 内容区 -->
    <main class="app-main" :class="{ 'has-player': hasPlayer }">
      <router-view v-slot="{ Component }">
        <transition name="page">
          <component :is="Component" :key="$route.fullPath" />
        </transition>
      </router-view>
    </main>

    <!-- 手机：底部导航 -->
    <BottomNav />

    <!-- 播放条（手机压在底栏之上，桌面贴底） -->
    <PlayerBar />

    <ToastContainer />
    <UpdateNotification />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useSettingsStore } from '@/stores/settings'
import { usePlayerStore } from '@/stores/player'
import SideNav from '@/components/common/SideNav.vue'
import BottomNav from '@/components/common/BottomNav.vue'
import PlayerBar from '@/components/common/PlayerBar.vue'
import ToastContainer from '@/components/common/ToastContainer.vue'
import UpdateNotification from '@/components/common/UpdateNotification.vue'

const settingsStore = useSettingsStore()
const playerStore = usePlayerStore()

const hasPlayer = computed(() => !!playerStore.currentStation)

onMounted(() => {
  settingsStore.init()
})
</script>

<style scoped>
.app-shell {
  min-height: 100vh;
  background: var(--bg);
}

.app-main {
  min-height: 100vh;
  padding-bottom: 24px;
  transition: padding-bottom 0.2s ease;
}

/* 手机：底栏 60 + 播放器 64 */
.app-main.has-player {
  padding-bottom: calc(148px + env(safe-area-inset-bottom, 0px));
}

/* 无播放器时也留出底栏 */
@media (max-width: 767px) {
  .app-main {
    padding-bottom: calc(84px + env(safe-area-inset-bottom, 0px));
  }
}

@media (min-width: 768px) {
  .app-main {
    padding-left: 232px;
    padding-bottom: 32px;
  }
  .app-main.has-player {
    padding-bottom: 104px;
  }
}

/* 页面切换的过渡写在 style.css 的全局层：scoped 里写会影响子组件根节点的
   transition 判定，路由切走时旧页面有卡住的风险 */
</style>

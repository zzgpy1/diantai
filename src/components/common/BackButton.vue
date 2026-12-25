<template>
  <button v-if="show" class="icon-btn shrink-0" :title="$t('common.back')" @click="goBack">
    <ArrowLeftIcon class="w-[19px] h-[19px]" />
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeftIcon } from '@heroicons/vue/24/outline'

const route = useRoute()
const router = useRouter()

const show = computed(() => route.path !== '/')

const goBack = () => {
  if (window.history.length > 1) router.back()
  else router.push('/')
}
</script>

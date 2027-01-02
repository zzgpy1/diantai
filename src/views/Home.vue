<template>
  <div class="min-h-screen">
    <!-- 顶栏：两端同一口径 -->
    <header class="page-head">
      <div class="page-head-inner">
        <div class="min-w-0 flex-1">
          <h1 class="title-xl truncate">
            {{ radioStore.appMode === 'global' ? t('home.titleGlobal') : t('home.titleCn') }}
          </h1>
          <p class="text-[12px] t3 mt-[2px] truncate tnum">
            {{ t('home.subtitle', { n: totalCount }) }}
          </p>
          <div class="mt-2 flex items-center gap-1.5">
            <button
              class="pill pill-sm"
              :class="{ 'pill-on': radioStore.appMode === 'cn' }"
              @click="switchMode('cn')"
            >
              {{ t('home.modeCn') }}
            </button>
            <button
              class="pill pill-sm"
              :class="{ 'pill-on': radioStore.appMode === 'global' }"
              @click="switchMode('global')"
            >
              {{ t('home.modeGlobal') }}
            </button>
          </div>
        </div>
        <button class="icon-btn md:hidden" :title="t('nav.search')" @click="$router.push('/search')">
          <MagnifyingGlassIcon class="w-5 h-5" />
        </button>
        <button
          class="btn-ghost hidden md:inline-flex !h-10"
          :disabled="randomLoading"
          @click="handleRandom"
        >
          <ArrowsRightLeftIcon class="w-4 h-4" />
          <span>{{ randomLoading ? t('home.randomGetting') : t('home.random') }}</span>
        </button>
      </div>
    </header>

    <div class="page pt-4 md:pt-6">
      <!-- 手机端主操作：一条渐变卡 -->
      <button class="hero md:hidden flex" :disabled="randomLoading" @click="handleRandom">
        <div class="text-left">
          <div class="text-[15px] font-bold text-white leading-tight">
            {{ randomLoading ? t('home.randomPicking') : t('home.random') }}
          </div>
          <div class="text-[12px] text-white/75 mt-[3px]">{{ t('home.randomSub', { n: totalCount }) }}</div>
        </div>
        <span class="hero-btn">
          <ArrowsRightLeftIcon class="w-[18px] h-[18px]" />
        </span>
      </button>

      <!-- 加载：骨架屏，避免空白跳动 -->
      <div v-if="loading" class="mt-4 md:mt-0">
        <div class="hscroll mb-3">
          <div v-for="i in 5" :key="'p' + i" class="skeleton h-[34px] w-[64px] rounded-full" />
        </div>
        <div class="grid gap-2.5 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          <div v-for="i in 10" :key="'s' + i" class="card flex flex-col items-center gap-2 p-3">
            <div class="skeleton w-[58px] h-[58px] rounded-[17px]" />
            <div class="skeleton h-3 w-2/3" />
            <div class="skeleton h-2.5 w-1/2" />
          </div>
        </div>
      </div>

      <!-- 错误 -->
      <div v-else-if="error" class="card p-8 text-center mt-4">
        <ExclamationTriangleIcon class="w-9 h-9 mx-auto mb-3" style="color: var(--warn)" />
        <p class="text-[14px] t1 font-medium">{{ error }}</p>
        <button class="btn-primary mt-4" @click="retryLoad">{{ t('action.retry') }}</button>
      </div>

      <template v-else>
        <!-- 筛选：分类与地区合并成一条视觉体系，不再两套样式打架 -->
        <div class="filters">
          <div class="hscroll">
            <button
              v-for="cat in categories"
              :key="'c' + cat.value"
              class="pill"
              :class="{ 'pill-on': currentCategory === cat.value && !currentProvince && !currentCountry }"
              @click="selectCategory(cat.value)"
            >
              {{ cat.label }}
            </button>
          </div>

          <div v-if="radioStore.appMode === 'cn'" class="hscroll mt-2">
            <button
              v-for="prov in provinces"
              :key="'r' + prov.value"
              class="pill pill-sm"
              :class="{ 'pill-on': currentProvince === prov.value }"
              @click="selectProvince(prov.value)"
            >
              {{ prov.label }}
            </button>
          </div>

          <!-- 全球模式：按国家/地区筛，按收录台数从多到少排；默认收一屏，箭头展开全部 -->
          <div v-else class="mt-2">
            <!-- 展开后「收起」放到列表上方，免得要滚过几十行才够得着 -->
            <button
              v-if="countryExpanded"
              class="fold-more fold-more-up"
              :title="t('home.collapseCountries')"
              @click="countryExpanded = false"
            >
              {{ t('home.collapseCountries') }}
              <ChevronDownIcon class="w-3.5 h-3.5 rotate-180" />
            </button>
            <div class="hscroll" :class="{ 'is-expanded': countryExpanded }">
              <button
                v-for="c in countryVisible"
                :key="'n' + c.value"
                class="pill pill-sm"
                :class="{ 'pill-on': currentCountry === c.value }"
                @click="selectCountry(c.value)"
              >
                {{ c.label }}<span v-if="c.count" class="opacity-60"> {{ c.count }}</span>
              </button>
            </div>
            <button
              v-if="!countryExpanded && countryRestCount > 0"
              class="fold-more"
              :title="t('home.expandCountries', { total: countryList.length, rest: countryRestCount })"
              @click="countryExpanded = true"
            >
              {{ t('home.expandCountries', { total: countryList.length, rest: countryRestCount }) }}
              <ChevronDownIcon class="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <!-- 列表 -->
        <section class="mt-4 md:mt-5">
          <!-- 无响应台自动收纳：低调一条，点开可看、可重测 -->
          <button
            v-if="hiddenInList.length > 0"
            class="hidden-bar"
            :class="{ 'hidden-bar-on': radioStore.showHidden }"
            @click="toggleHidden"
          >
            <EyeSlashIcon class="w-4 h-4 shrink-0" />
            <span class="min-w-0 truncate">
              {{
                radioStore.showHidden
                  ? t('home.hiddenShowing', { n: hiddenInList.length })
                  : t('home.hiddenAuto', { n: hiddenInList.length })
              }}
            </span>
            <span class="hidden-bar-act">{{ radioStore.showHidden ? t('action.hide') : t('action.view') }}</span>
          </button>

          <button
            v-if="radioStore.showHidden && hiddenInList.length > 0"
            class="hidden-retry"
            :disabled="retryingHidden"
            @click="recheckHidden"
          >
            <ArrowPathIcon class="w-[13px] h-[13px]" :class="{ spin: retryingHidden }" />
            <span>{{ retryingHidden ? t('home.rechecking', { done: retryDone, total: retryTotal }) : t('home.recheck') }}</span>
          </button>

          <div class="flex items-end justify-between mb-2.5">
            <div class="min-w-0">
              <h2 class="title-lg truncate">{{ listTitle }}</h2>
              <p class="text-[12px] t3 mt-[1px] tnum">
                {{ isGlobalOverview ? t('home.regionCount', { n: listCount }) : t('home.stationCount', { n: listCount }) }}
                <span v-if="countryLoadingNow && currentCountry" class="opacity-70"> {{ t('home.loadingCountry') }}</span>
                <span
                  v-else-if="currentCategory && radioStore.allCountriesLoading"
                  class="opacity-70"
                >
                  {{ t('home.loadingAll', { done: radioStore.countriesDone, total: radioStore.countriesTotal }) }}
                </span>
              </p>
            </div>
            <button class="refresh" :disabled="anyRefreshing" @click="refreshCurrent">
              <ArrowPathIcon class="w-[14px] h-[14px]" :class="{ spin: anyRefreshing }" />
              <span>{{ anyRefreshing ? t('home.refreshing') : t('home.refresh') }}</span>
            </button>
          </div>

          <!-- 全球模式默认：点「全球」直接把各国频道分组铺开，不用先点国家 -->
          <template v-if="isGlobalOverview">
            <div v-if="countryGroups.length === 0" class="card p-10 text-center">
              <SignalSlashIcon class="w-8 h-8 mx-auto mb-2 t3" />
              <p class="text-[13px] t3">{{ t('home.noOverseas') }}</p>
            </div>

            <div v-else class="space-y-5">
              <section v-for="g in visibleGroups" :key="g.code">
                <div class="mb-2 flex items-center justify-between gap-2">
                  <h3 class="group-title min-w-0 truncate">
                    {{ g.label }}
                    <span class="group-count tnum">{{ t('home.groupCount', { n: g.count }) }}</span>
                  </h3>
                  <button class="group-more shrink-0" @click="jumpCountry(g.code)">{{ t('action.viewAll') }}</button>
                </div>
                <div class="grid items-start gap-2.5 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                  <StationCard
                    v-for="station in g.stations"
                    :key="station.stationuuid"
                    :station="station"
                  />
                </div>
              </section>
            </div>

            <div v-if="groupRestCount > 0" class="mt-4">
              <button class="btn-ghost w-full !h-11" @click="loadMoreGroups">
                {{ t('home.moreGroups', { n: groupRestCount > GROUP_BATCH ? GROUP_BATCH : groupRestCount, rest: groupRestCount }) }}                <ChevronDownIcon class="w-4 h-4 opacity-60" />
              </button>
            </div>
          </template>

          <template v-else>
            <div v-if="listCount === 0" class="card p-10 text-center">
              <SignalSlashIcon class="w-8 h-8 mx-auto mb-2 t3" />
              <p class="text-[13px] t3">{{ t('home.noMatch') }}</p>
            </div>

            <div v-else class="grid gap-2.5 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 items-start">
              <StationCard
                v-for="station in visibleList"
                :key="station.stationuuid"
                :station="station"
              />
            </div>

            <!-- 分批渲染：一次只挂 40 张卡，手机端不至于一开页就压满 DOM -->
            <div v-if="hasMore" class="mt-3">
              <button class="btn-ghost w-full !h-11" @click="loadMore">
                {{ t('home.loadMore', { n: restCount > PAGE_SIZE ? PAGE_SIZE : restCount, rest: restCount }) }}
              </button>
            </div>
          </template>
        </section>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRadioStore } from '@/stores/radio'
import { usePlayerStore } from '@/stores/player'
import { useToastStore } from '@/stores/toast'
import {
  ArrowsRightLeftIcon,
  MagnifyingGlassIcon,
  ArrowPathIcon,
  SignalSlashIcon,
  ExclamationTriangleIcon,
  EyeSlashIcon,
  ChevronDownIcon
} from '@heroicons/vue/24/outline'
import StationCard from '@/components/common/StationCard.vue'
import { useI18n } from 'vue-i18n'
import type { RadioStation } from '@/types/radio'
import { globalStations } from '@/config/globalStations'
import { countryIndex } from '@/config/countryIndex'

const { t } = useI18n()
const radioStore = useRadioStore()
const playerStore = usePlayerStore()
const toastStore = useToastStore()

const loading = ref(true)
const error = ref<string | null>(null)
const randomLoading = ref(false)
const currentCategory = ref('')
const currentProvince = ref('')
const currentCountry = ref('')
const chinaLoading = ref(false)
const categoryLoading = ref(false)
const provinceLoading = ref(false)

const categories = computed(() => [
  { value: '', label: t('filter.all') },
  { value: 'music', label: t('tag.music') },
  { value: 'news', label: t('tag.news') },
  { value: 'talk', label: t('tag.talk') },
  { value: 'sports', label: t('tag.sports') }
])

const provinceList = [
  { value: '', label: t('region.all') },
  { value: '北京', label: t('region.beijing') },
  { value: '上海', label: t('region.shanghai') },
  { value: '广东', label: t('region.guangdong') },
  { value: '浙江', label: t('region.zhejiang') },
  { value: '江苏', label: t('region.jiangsu') },
  { value: '福建', label: t('region.fujian') },
  { value: '四川', label: t('region.sichuan') },
  { value: '湖北', label: t('region.hubei') },
  { value: '湖南', label: t('region.hunan') },
  { value: '河南', label: t('region.henan') },
  { value: '山东', label: t('region.shandong') },
  { value: '辽宁', label: t('region.liaoning') },
  { value: '黑龙江', label: t('region.heilongjiang') },
  { value: '吉林', label: t('region.jilin') },
  { value: '河北', label: t('region.hebei') },
  { value: '山西', label: t('region.shanxi') },
  { value: '陕西', label: t('region.shaanxi') },
  { value: '甘肃', label: t('region.gansu') },
  { value: '青海', label: t('region.qinghai') },
  { value: '云南', label: t('region.yunnan') },
  { value: '贵州', label: t('region.guizhou') },
  { value: '安徽', label: t('region.anhui') },
  { value: '江西', label: t('region.jiangxi') },
  { value: '海南', label: t('region.hainan') },
  { value: '内蒙古', label: t('region.neimenggu') },
  { value: '新疆', label: t('region.xinjiang') },
  { value: '西藏', label: t('region.xizang') },
  { value: '宁夏', label: t('region.ningxia') },
  { value: '广西', label: t('region.guangxi') },
  { value: '台湾', label: t('region.taiwan') },
  { value: '香港', label: t('region.hongkong') },
  { value: '澳门', label: t('region.macau') }
]

const provinces = computed(() => provinceList)

// 全球模式的国家/地区筛选：优先用索引表（含该国总台数），索引缺失时回落到精选统计
const countryList = computed(() => {
  if (countryIndex.length > 0) {
    return [{ value: '', label: t('region.allCountries'), count: 0 }, ...countryIndex.map(c => ({ value: c.code, label: c.name, count: c.count }))]
  }
  const map = new Map<string, { value: string; label: string; count: number }>()
  for (const s of globalStations) {
    const code = s.countrycode || ''
    if (!code) continue
    const cur = map.get(code) || { value: code, label: s.country || code, count: 0 }
    cur.count++
    map.set(code, cur)
  }
  const list = Array.from(map.values()).sort((a, b) => b.count - a.count)
  return [{ value: '', label: t('region.allCountries'), count: globalStations.length }, ...list]
})

/** 已从分片里拉到的国家全量数据 */
const countryFull = ref<Record<string, RadioStation[]>>({})
const countryLoadingNow = ref(false)

// 200 个国家/地区全平铺会把首屏撑满，默认只漏一屏能看下的量，
// 想找小众国家点向下箭头再展开。当前选中的国家永远保持可见。
const COUNTRY_COLLAPSED = 12
const countryExpanded = ref(false)

const countryVisible = computed(() => {
  const all = countryList.value
  if (countryExpanded.value || all.length <= COUNTRY_COLLAPSED + 1) return all
  const head = all.slice(0, COUNTRY_COLLAPSED)
  const cur = currentCountry.value
  if (cur && !head.some(c => c.value === cur)) {
    const picked = all.find(c => c.value === cur)
    if (picked) return [...head, picked]
  }
  return head
})

const countryRestCount = computed(() => Math.max(0, countryList.value.length - COUNTRY_COLLAPSED))

const getCountryLabel = (code: string) => {
  const found = countryList.value.find(c => c.value === code)
  return found ? found.label : code
}

const selectCountry = async (code: string) => {
  currentCountry.value = currentCountry.value === code ? '' : code
  currentCategory.value = ''
  currentProvince.value = ''
  radioStore.categoryStations = []
  radioStore.provinceStations = []
  visibleCount.value = PAGE_SIZE

  const target = currentCountry.value
  if (!target) return
  // 先用手上的精选台立刻出列表，再去拉该国全量，拉到后替换（不阻塞、不影响播放）
  if (countryFull.value[target]) return
  countryLoadingNow.value = true
  try {
    const list = await radioStore.loadCountryStations(target)
    if (list && list.length && currentCountry.value === target) {
      countryFull.value = { ...countryFull.value, [target]: list }
      // 分片里的台首次进列表，排一次后台巡检，坏的自动收起、恢复的自动回来
      void radioStore.sweepStations(list)
    }
  } finally {
    countryLoadingNow.value = false
  }
}

// ---------- 全球模式默认视图：按国家分组直接铺开 ----------
// 以前切到全球只有一排国家 pill，列表还得点某个国家才出来，
// 现在默认就把各国频道分组平铺，点国家只是「只看这一国」。
const GROUP_PER_COUNTRY = 6
const GROUP_BATCH = 8
const groupVisibleCount = ref(GROUP_BATCH)

const isGlobalOverview = computed(
  () =>
    radioStore.appMode === 'global' &&
    !currentCountry.value &&
    !currentCategory.value &&
    !currentProvince.value
)

const countryGroups = computed(() => {
  if (!isGlobalOverview.value) return [] as { code: string; label: string; count: number; stations: RadioStation[] }[]
  const hidden = radioStore.hiddenUUIDs
  const out: { code: string; label: string; count: number; stations: RadioStation[] }[] = []
  for (const c of countryList.value) {
    if (!c.value) continue
    let list = stationsOfCountry(c.value)
    if (!radioStore.showHidden && hidden.size) list = list.filter(s => !hidden.has(s.stationuuid))
    if (!list.length) continue
    out.push({
      code: c.value,
      label: c.label,
      count: c.count || list.length,
      stations: list.slice(0, GROUP_PER_COUNTRY)
    })
  }
  return out
})

const visibleGroups = computed(() => countryGroups.value.slice(0, groupVisibleCount.value))
const groupRestCount = computed(() => Math.max(0, countryGroups.value.length - groupVisibleCount.value))
const loadMoreGroups = () => {
  groupVisibleCount.value += GROUP_BATCH
}

const jumpCountry = async (code: string) => {
  groupVisibleCount.value = GROUP_BATCH
  await selectCountry(code)
  if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' })
}

const switchMode = async (mode: 'cn' | 'global') => {
  if (radioStore.appMode === mode) return
  radioStore.setAppMode(mode)
  currentCategory.value = ''
  currentProvince.value = ''
  currentCountry.value = ''
  countryExpanded.value = false
  radioStore.categoryStations = []
  radioStore.provinceStations = []
  visibleCount.value = PAGE_SIZE
  await radioStore.loadChinaStations()
  // 切到全球模式后，空闲时悄悄把台数最多的几个国家拉到本地，点开就不用等
  if (mode === 'global' && countryIndex.length > 0) {
    radioStore.warmupCountries(countryIndex.slice(0, 12).map(c => c.code), 2)
  }
}

const chinaStations = computed(() => radioStore.chinaStations)
const categoryStations = computed(() => radioStore.categoryStations)
const provinceStations = computed(() => radioStore.provinceStations)

const anyRefreshing = computed(
  () => chinaLoading.value || categoryLoading.value || provinceLoading.value
)

const totalCount = computed(() => {
  if (radioStore.appMode !== 'global') return chinaStations.value.length
  // 全球模式：顶栏报的是「全部收录台数」，不是首屏这一屏的条数
  const overseas = countryIndex.reduce((n, c) => n + c.count, 0)
  const home = chinaStations.value.filter(s => s.countrycode === 'CN').length
  return overseas + home
})

// 当前该显示哪一份列表
// https 网页里播不了 http 流，渲染层再保险一次（分片数据是从 JSON 来的，没走 store 的过滤）
const isHttpsPage = typeof window !== 'undefined' && window.location.protocol === 'https:'
const playableHere = (s: RadioStation) =>
  !isHttpsPage || /^https:\/\//i.test(s.url_resolved || s.url || '')

/** 某国家的台：分片拉到了用全量，否则先用手上精选 */
const stationsOfCountry = (code: string): RadioStation[] => {
  const full = countryFull.value[code]
  if (full && full.length) return full.filter(playableHere)
  return chinaStations.value.filter(s => s.countrycode === code)
}

/** 分类列表：全球模式用「全部分片合并后的结果」，国内用官方分类接口结果 */
const activeCategoryList = computed<RadioStation[]>(() => {
  if (!currentCategory.value) return []
  if (radioStore.appMode === 'global') return radioStore.categoryGlobalStations
  return categoryStations.value
})

const currentList = computed<RadioStation[]>(() => {
  const base = currentCountry.value ? stationsOfCountry(currentCountry.value) : chinaStations.value
  const raw = currentCategory.value
    ? activeCategoryList.value
    : currentProvince.value
      ? provinceStations.value
      : base
  // 巡检判定无响应的台先收起来，用户点「查看」才放出来
  if (radioStore.showHidden) return raw
  const hidden = radioStore.hiddenUUIDs
  if (!hidden.size) return raw
  return raw.filter(s => !hidden.has(s.stationuuid))
})

/** 当前筛选下被自动隐藏的台，展开时给用户看 */
const hiddenInList = computed<RadioStation[]>(() => {
  const base = currentCountry.value ? stationsOfCountry(currentCountry.value) : chinaStations.value
  const raw = currentCategory.value
    ? activeCategoryList.value
    : currentProvince.value
      ? provinceStations.value
      : base
  const hidden = radioStore.hiddenUUIDs
  if (!hidden.size) return []
  return raw.filter(s => hidden.has(s.stationuuid))
})

const toggleHidden = () => {
  radioStore.showHidden = !radioStore.showHidden
}

// 手动重测被隐藏的台：探到能播的会立刻从隐藏里放出来
const retryingHidden = ref(false)
const retryDone = ref(0)
const retryTotal = ref(0)
const recheckHidden = async () => {
  if (retryingHidden.value) return
  const targets = [...hiddenInList.value]
  if (targets.length === 0) return

  retryingHidden.value = true
  retryDone.value = 0
  retryTotal.value = targets.length
  let recovered = 0
  try {
    let cursor = 0
    const worker = async () => {
      while (cursor < targets.length) {
        const s = targets[cursor++]
        if (await radioStore.recheckStation(s)) recovered++
        retryDone.value++
      }
    }
    await Promise.all(Array.from({ length: Math.min(3, targets.length) }, worker))
    toastStore.showInfo(recovered > 0 ? t('toast.recovered', { n: recovered }) : t('toast.stillOffline'))
  } finally {
    retryingHidden.value = false
  }
}

const listCount = computed(() =>
  isGlobalOverview.value ? countryGroups.value.length : currentList.value.length
)

// 分批渲染：一次挂 40 张卡，别让 271 张卡一开页就压满 DOM（手机端会明显卡）
const PAGE_SIZE = 40
const visibleCount = ref(PAGE_SIZE)
const visibleList = computed(() => currentList.value.slice(0, visibleCount.value))
const restCount = computed(() => Math.max(0, currentList.value.length - visibleCount.value))
const hasMore = computed(() => restCount.value > 0)
const loadMore = () => {
  visibleCount.value += PAGE_SIZE
}
watch([currentCategory, currentProvince, currentCountry], () => {
  visibleCount.value = PAGE_SIZE
})

const listTitle = computed(() => {
  if (currentCategory.value) return getCategoryLabel(currentCategory.value)
  if (currentProvince.value) return getProvinceLabel(currentProvince.value)
  if (currentCountry.value) return getCountryLabel(currentCountry.value)
  if (isGlobalOverview.value) return t('filter.byCountry')
  return radioStore.appMode === 'global' ? t('filter.globalChannels') : t('filter.allChannels')
})

const getCategoryLabel = (value: string) => {
  const found = categories.value.find(c => c.value === value)
  return found ? found.label : value
}

const getProvinceLabel = (value: string) => {
  const found = provinceList.find(p => p.value === value)
  return found ? found.label : value
}

const refreshChina = async () => {
  chinaLoading.value = true
  try {
    await radioStore.loadChinaStations()
    toastStore.showInfo(t('toast.refreshed'))
  } catch {
    toastStore.showError(t('toast.refreshFailed'))
  } finally {
    chinaLoading.value = false
  }
}

const refreshCategory = async () => {
  if (!currentCategory.value) return
  categoryLoading.value = true
  try {
    await radioStore.loadCategoryStations(currentCategory.value)
    toastStore.showInfo(`${t('toast.refreshed')} · ${getCategoryLabel(currentCategory.value)}`)
  } catch {
    toastStore.showError(t('toast.refreshFailed'))
  } finally {
    categoryLoading.value = false
  }
}

const refreshProvince = async () => {
  if (!currentProvince.value) return
  provinceLoading.value = true
  try {
    await radioStore.loadProvinceStations(currentProvince.value)
    toastStore.showInfo(`${t('toast.refreshed')} · ${getProvinceLabel(currentProvince.value)}`)
  } catch {
    toastStore.showError(t('toast.refreshFailed'))
  } finally {
    provinceLoading.value = false
  }
}

// 一个按钮管三种列表，省掉三个重复入口
const refreshCurrent = () => {
  if (currentCategory.value) return refreshCategory()
  if (currentProvince.value) return refreshProvince()
  return refreshChina()
}

const selectCategory = async (tag: string) => {
  if (currentCategory.value === tag) {
    currentCategory.value = ''
    radioStore.categoryStations = []
    return
  }
  currentCategory.value = tag
  currentProvince.value = ''
  radioStore.provinceStations = []
  if (tag === '') {
    radioStore.categoryStations = []
    return
  }
  await radioStore.loadCategoryStations(tag)
  // 全球模式下先用手上的精选 + 已加载国家出结果，再把其余国家分片在后台拉全，
  // 拉到一个补一批，列表自己会变长（不用用户手动刷新）
  if (radioStore.appMode === 'global') {
    void radioStore.prefetchAllCountries()
  }
}

const selectProvince = async (prov: string) => {
  if (currentProvince.value === prov) {
    currentProvince.value = ''
    radioStore.provinceStations = []
    return
  }
  currentProvince.value = prov
  currentCategory.value = ''
  radioStore.categoryStations = []
  if (prov === '') {
    radioStore.provinceStations = []
    return
  }
  await radioStore.loadProvinceStations(prov)
}

const handleRandom = async () => {
  if (randomLoading.value) return
  randomLoading.value = true
  try {
    if (currentList.value.length > 0) {
      const pool = currentList.value
      const random = pool[Math.floor(Math.random() * pool.length)]
      await playerStore.playStation(random)
      return
    }
    if (radioStore.topStations.length > 0) {
      const random = radioStore.topStations[Math.floor(Math.random() * radioStore.topStations.length)]
      await playerStore.playStation(random)
      toastStore.showInfo(t('toast.randomFrom'))
      return
    }
    toastStore.showError(t('toast.noStations'))
  } catch (err) {
    console.error('随机失败', err)
    toastStore.showError(t('toast.randomFailedFull'))
  } finally {
    randomLoading.value = false
  }
}

const retryLoad = () => {
  error.value = null
  loading.value = true
  initData()
}

const initData = async () => {
  try {
    // 本地 271 台同步出列表，首屏不等任何外网请求
    await radioStore.loadChinaStations()
    error.value = null
  } catch {
    error.value = t('toast.channelListFailed')
  } finally {
    loading.value = false
  }
  // 其余数据后台补，慢或失败都不影响首页
  void radioStore.loadTopStations()
  void radioStore.loadLatestStations()
  void radioStore.loadCountries()
}

// 巡检把台救回来时轻提示一下，别让用户以为台自己消失了
let lastRecoverAt = 0
watch(
  () => radioStore.hiddenCount,
  (now, prev) => {
    if (prev > now && now >= 0 && Date.now() - lastRecoverAt > 60000) {
      lastRecoverAt = Date.now()
      toastStore.showInfo(t('toast.recoveredInList', { n: prev - now }))
    }
  }
)

onMounted(initData)
</script>

<style scoped>
/* 注意：这里不能写 display，否则 scoped 选择器的优先级会压过 md:hidden，
   电脑端会跟着露出这张手机专供的卡 */
.hero {
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  padding: 16px;
  border: none;
  border-radius: var(--radius-card);
  background-image: linear-gradient(135deg, #0a84ff 0%, #6a5cff 60%, #b45cff 100%);
  box-shadow: 0 12px 28px -16px rgba(10, 132, 255, 0.75);
  transition: transform 0.16s ease;
}
.hero:active {
  transform: scale(0.99);
}
.hero-btn {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.2);
  color: #fff;
  flex-shrink: 0;
}

/* 按国家分组：组名 + 台数 + 「查看全部」 */
.group-title {
  font-size: 15px;
  font-weight: 700;
  color: var(--text);
  letter-spacing: -0.01em;
}
.group-count {
  margin-left: 6px;
  font-size: 12px;
  font-weight: 500;
  color: var(--text-2);
  opacity: 0.85;
}
.group-more {
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 550;
  color: #0a84ff;
  background: transparent;
  border: 1px solid var(--line);
  transition: all 0.16s ease;
}
.group-more:hover {
  border-color: rgba(10, 132, 255, 0.25);
  background: rgba(10, 132, 255, 0.06);
}

.filters {
  padding-top: 2px;
}

/* 无响应台收纳条：低调一条虚线，展开时才变实线 */
.hidden-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  margin-bottom: 10px;
  padding: 9px 12px;
  border-radius: 12px;
  border: 1px dashed var(--line-strong);
  background: var(--card);
  color: var(--text-2);
  font-size: 12.5px;
  text-align: left;
  transition: border-color 0.16s ease, color 0.16s ease, background 0.16s ease;
}
.hidden-bar:hover {
  color: var(--text);
  border-color: var(--text-2);
}
.hidden-bar-on {
  border-style: solid;
  color: var(--text-2);
}
.hidden-bar-act {
  margin-left: auto;
  flex-shrink: 0;
  font-weight: 600;
  color: #0a84ff;
}

.hidden-retry {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin: -2px 0 10px 4px;
  padding: 3px 2px;
  font-size: 12px;
  color: var(--text-2);
  transition: color 0.16s ease;
}
.hidden-retry:hover:not(:disabled) {
  color: #0a84ff;
}
.hidden-retry:disabled {
  opacity: 0.7;
}

.refresh {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 30px;
  padding-inline: 11px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 550;
  color: var(--text-2);
  background: var(--card);
  border: 1px solid var(--line);
  transition: all 0.16s ease;
}
.refresh:hover:not(:disabled) {
  color: var(--text);
  border-color: var(--line-strong);
}
.refresh:disabled {
  opacity: 0.6;
}

.spin {
  animation: spin 0.9s linear infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>

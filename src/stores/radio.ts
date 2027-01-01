import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { radioAPI } from '@/services/radioApi'
import type { RadioStation, Country, Language, Tag } from '@/types/radio'
import { useToastStore } from './toast'
import { localStations } from '@/config/localStations'
import { globalStations } from '@/config/globalStations'
import { probeStationUrls, probeInBatches, probeConfig, type ProbeStatus } from '@/utils/audioProbe'
import { useHealthStore } from './health'

// 省份 → 地级市列表（与之前相同，完整保留）
const PROVINCE_CITIES: Record<string, string[]> = {
  '北京': ['北京'],
  '上海': ['上海'],
  '天津': ['天津'],
  '重庆': ['重庆'],
  '广东': ['广州', '深圳', '珠海', '汕头', '佛山', '韶关', '湛江', '肇庆', '江门', '茂名', '惠州', '梅州', '汕尾', '河源', '阳江', '清远', '东莞', '中山', '潮州', '揭阳', '云浮'],
  '浙江': ['杭州', '宁波', '温州', '嘉兴', '湖州', '绍兴', '金华', '衢州', '舟山', '台州', '丽水'],
  '江苏': ['南京', '无锡', '徐州', '常州', '苏州', '南通', '连云港', '淮安', '盐城', '扬州', '镇江', '泰州', '宿迁'],
  '福建': ['福州', '厦门', '莆田', '三明', '泉州', '漳州', '南平', '龙岩', '宁德'],
  '四川': ['成都', '自贡', '攀枝花', '泸州', '德阳', '绵阳', '广元', '遂宁', '内江', '乐山', '南充', '眉山', '宜宾', '广安', '达州', '雅安', '巴中', '资阳', '阿坝', '甘孜', '凉山'],
  '湖北': ['武汉', '黄石', '十堰', '宜昌', '襄阳', '鄂州', '荆门', '孝感', '荆州', '黄冈', '咸宁', '随州', '恩施'],
  '湖南': ['长沙', '株洲', '湘潭', '衡阳', '邵阳', '岳阳', '常德', '张家界', '益阳', '郴州', '永州', '怀化', '娄底', '湘西'],
  '河南': ['郑州', '开封', '洛阳', '平顶山', '安阳', '鹤壁', '新乡', '焦作', '濮阳', '许昌', '漯河', '三门峡', '南阳', '商丘', '信阳', '周口', '驻马店', '济源'],
  '山东': ['济南', '青岛', '淄博', '枣庄', '东营', '烟台', '潍坊', '济宁', '泰安', '威海', '日照', '临沂', '德州', '聊城', '滨州', '菏泽'],
  '辽宁': ['沈阳', '大连', '鞍山', '抚顺', '本溪', '丹东', '锦州', '营口', '阜新', '辽阳', '盘锦', '铁岭', '朝阳', '葫芦岛'],
  '黑龙江': ['哈尔滨', '齐齐哈尔', '鸡西', '鹤岗', '双鸭山', '大庆', '伊春', '佳木斯', '七台河', '牡丹江', '黑河', '绥化'],
  '吉林': ['长春', '吉林', '四平', '辽源', '通化', '白山', '松原', '白城'],
  '河北': ['石家庄', '唐山', '秦皇岛', '邯郸', '邢台', '保定', '张家口', '承德', '沧州', '廊坊', '衡水'],
  '山西': ['太原', '大同', '阳泉', '长治', '晋城', '朔州', '晋中', '运城', '忻州', '临汾', '吕梁'],
  '陕西': ['西安', '铜川', '宝鸡', '咸阳', '渭南', '延安', '汉中', '榆林', '安康', '商洛'],
  '甘肃': ['兰州', '嘉峪关', '金昌', '白银', '天水', '武威', '张掖', '平凉', '酒泉', '庆阳', '定西', '陇南', '临夏', '甘南'],
  '青海': ['西宁', '海东', '海北', '黄南', '海南', '果洛', '玉树', '海西'],
  '云南': ['昆明', '曲靖', '玉溪', '保山', '昭通', '丽江', '普洱', '临沧', '楚雄', '红河', '文山', '西双版纳', '大理', '德宏', '怒江', '迪庆'],
  '贵州': ['贵阳', '六盘水', '遵义', '安顺', '毕节', '铜仁', '黔西南', '黔东南', '黔南'],
  '安徽': ['合肥', '芜湖', '蚌埠', '淮南', '马鞍山', '淮北', '铜陵', '安庆', '黄山', '滁州', '阜阳', '宿州', '六安', '亳州', '池州', '宣城'],
  '江西': ['南昌', '景德镇', '萍乡', '九江', '新余', '鹰潭', '赣州', '吉安', '宜春', '抚州', '上饶'],
  '海南': ['海口', '三亚', '三沙', '儋州', '五指山', '琼海', '文昌', '万宁', '东方'],
  '内蒙古': ['呼和浩特', '包头', '乌海', '赤峰', '通辽', '鄂尔多斯', '呼伦贝尔', '巴彦淖尔', '乌兰察布', '兴安', '锡林郭勒', '阿拉善'],
  '新疆': ['乌鲁木齐', '克拉玛依', '吐鲁番', '哈密', '昌吉', '博尔塔拉', '巴音郭楞', '阿克苏', '克孜勒苏', '喀什', '和田', '伊犁', '塔城', '阿勒泰'],
  '西藏': ['拉萨', '日喀则', '昌都', '林芝', '山南', '那曲', '阿里'],
  '宁夏': ['银川', '石嘴山', '吴忠', '固原', '中卫'],
  '广西': ['南宁', '柳州', '桂林', '梧州', '北海', '防城港', '钦州', '贵港', '玉林', '百色', '贺州', '河池', '来宾', '崇左'],
  '台湾': ['台湾', '台北', '高雄', '台中', '台南', '基隆', '新竹', '嘉义'],
  '香港': ['香港'],
  '澳门': ['澳门']
}

export const useRadioStore = defineStore('radio', () => {
  const toastStore = useToastStore()
  const healthStore = useHealthStore()
  /** 用户是否手动展开「被自动隐藏的无响应台」 */
  const showHidden = ref(false)
  const stations = ref<RadioStation[]>([])
  const topStations = ref<RadioStation[]>([])
  const latestStations = ref<RadioStation[]>([])
  const chinaStations = ref<RadioStation[]>([])
  const categoryStations = ref<RadioStation[]>([])
  const provinceStations = ref<RadioStation[]>([])
  const countries = ref<Country[]>([])
  const languages = ref<Language[]>([])
  const tags = ref<Tag[]>([])
  const isLoading = ref(false)
  const error = ref<string | null>(null)
  const searchQuery = ref('')

  // ---------- 中国 / 全球 双模式 ----------
  // cn：只看国内（含港澳台），沿用原有的国内实测清单
  // global：国内 + 境外实测可播台（globalStations.ts）
  const APP_MODE_KEY = 'diantai_app_mode'
  const appMode = ref<'cn' | 'global'>(
    (() => {
      try {
        return localStorage.getItem(APP_MODE_KEY) === 'global' ? 'global' : 'cn'
      } catch {
        return 'cn'
      }
    })()
  )
  const setAppMode = (m: 'cn' | 'global') => {
    appMode.value = m
    try {
      localStorage.setItem(APP_MODE_KEY, m)
    } catch {
      /* 隐私模式下 localStorage 不可用，忽略 */
    }
  }

  // ---------- 境外分片按需加载 ----------
  // globalStations 里只放「每国精选若干台」用于首屏秒开；
  // 某国全部台单独存成静态 JSON（dist/data/g/<国家码>.json），点哪个国家拉哪个，
  // 首屏包体与全球数据总量解耦，不影响启动和播放。
  const countryCache = ref<Record<string, RadioStation[]>>({})
  const countryLoading = ref<Record<string, boolean>>({})

  const loadCountryStations = async (code: string): Promise<RadioStation[]> => {
    if (!code) return []
    const hit = countryCache.value[code]
    if (hit) return hit
    if (countryLoading.value[code]) return []
    countryLoading.value = { ...countryLoading.value, [code]: true }
    try {
      const base = import.meta.env.BASE_URL || '/'
      const res = await fetch(`${base}data/g/${code.toLowerCase()}.json`)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const list = (await res.json()) as RadioStation[]
      countryCache.value = { ...countryCache.value, [code]: list }
      return list
    } catch {
      // 分片缺失不算错误，回落成精选里的那几台
      countryCache.value = { ...countryCache.value, [code]: [] }
      return []
    } finally {
      countryLoading.value = { ...countryLoading.value, [code]: false }
    }
  }

  // 后台预热：空闲时按台数从多到少慢慢拉几个热门国家，用户点开时已经在本地
  const warmupCountries = (codes: string[], batch = 2) => {
    const run = (idx: number) => {
      if (idx >= codes.length) return
      const next = () => {
        const idle = (window as any).requestIdleCallback
        if (idle) idle(() => run(idx + batch))
        else setTimeout(() => run(idx + batch), 3000)
      }
      Promise.all(codes.slice(idx, idx + batch).map(c => loadCountryStations(c))).finally(next)
    }
    run(0)
  }

  // 当前模式的完整源清单：中国模式只含国内台，全球模式 = 国内 + 境外（按 URL 去重）
  const sourceStations = computed<RadioStation[]>(() => {
    if (appMode.value !== 'global') return localStations
    const seen = new Set(localStations.map(s => s.url))
    return [...localStations, ...globalStations.filter(s => !seen.has(s.url))]
  })

  // https 页面里浏览器会拦截 http 流（Mixed Content），这类台在网页端直接隐藏；
  // 桌面端与安卓客户端不受此限制，照常显示可播
  const isHttpsPage = typeof window !== 'undefined' && window.location.protocol === 'https:'
  const playableInEnv = (s: RadioStation): boolean =>
    !isHttpsPage || /^https:\/\//i.test(s.url_resolved || s.url || '')

  const selectedCountry = ref(appMode.value === 'cn' ? 'CN' : '')
  const selectedLanguage = ref('')
  const selectedTag = ref('')
  const currentCategory = ref<string>('')

  // ---------- 失效管理（已废弃，改为临时标记）----------
  // 老做法是「点一下播不了就把台从列表里删掉、永久写进 localStorage」，
  // 网络抖一下就能把一批本来能播的台永久干掉，刷新也不回来。
  // 现在只做临时标记（probeMap），下次预检重新判定；这里保留空壳仅为兼容，
  // 并在启动时清掉历史标记，让之前被误删的台全部回来。
  const LEGACY_INVALID_KEY = 'invalid_stations'
  const getInvalidUUIDs = (): Set<string> => new Set()
  try {
    localStorage.removeItem(LEGACY_INVALID_KEY)
  } catch {
    /* 隐私模式下 localStorage 不可用，忽略 */
  }

  const markInvalid = (station: RadioStation) => {
    // 不再从任何列表里移除，只标成临时不可用，允许下次预检或手动重试复活
    if (station && station.stationuuid) probeMap.value[station.stationuuid] = 'dead'
  }

  // ---------- 合并本地源与 API，构建备用 URL 列表 ----------
  // 已停用：现策略是只发本地实测清单，API 不再往列表里加台，
  // 改为 enrichFromApi 只补台标/标签。保留此注释说明历史逻辑，勿再启用。


  // ---------- 可用性预检 ----------
  // 列表出来后在后台把每条流摸一遍，死的标灰禁点，活的顺手把地址换成实测通的那个
  const probeMap = ref<Record<string, ProbeStatus>>({})
  const probing = ref(false)

  const probeList = async (list: RadioStation[]) => {
    const targets = list
      .filter(s => s && s.stationuuid && !(s.stationuuid in probeMap.value))
      .slice(0, probeConfig.limit)
    if (targets.length === 0) return
    probing.value = true
    try {
      await probeInBatches(
        targets,
        async station => {
          const raw = station.allUrls && station.allUrls.length
            ? station.allUrls
            : [station.url_resolved || station.url]
          return probeStationUrls(raw.filter(Boolean))
        },
        (station, good, trusted) => {
          // 这一批全判死 → 当成网络抖动误判，不写状态，下一轮再摸
          if (!trusted) return
          if (good) {
            // 记下实测能通的地址，播放时直接用它，省掉一次必然失败的尝试
            station.url_resolved = good
            station.url = good
            probeMap.value[station.stationuuid] = 'ok'
          } else {
            probeMap.value[station.stationuuid] = 'dead'
          }
        }
      )
    } finally {
      probing.value = false
    }
  }

  const getProbeStatus = (uuid: string): ProbeStatus | undefined => probeMap.value[uuid]

  /** 用户手动刷新时，清掉这批台的探测结果重新摸一遍 */
  const reProbe = (list: RadioStation[]) => {
    list.forEach(s => {
      if (s && s.stationuuid) delete probeMap.value[s.stationuuid]
    })
    void probeList(list)
  }

  // 首屏先把带宽让给列表渲染和播放，预检晚一点再摸，避免一打开就几十个请求
  const scheduleProbe = (list: RadioStation[], delay = 2500) => {
    setTimeout(() => void probeList(list), delay)
  }

  // 本地源按标签过滤
  // 国内清单的 tags 是中文（音乐 / 新闻 / 谈话…），境外源的 tags 是英文（music / news / talk…），
  // 只做 includes 的话在全球模式下点「音乐」永远只能筛到国内台，所以这里补一层中英映射。
  const TAG_ALIASES: Record<string, string[]> = {
    音乐: ['music', 'pop', 'rock', 'jazz', 'classical', 'dance', 'electronic', 'hip hop', 'hip-hop', 'blues', 'folk', 'country music', 'soul', 'reggae', 'metal', 'oldies', 'alternative', 'world music', 'easy listening', 'lounge', 'hits', 'top 40'],
    新闻: ['news', 'current affairs', 'information', 'info radio'],
    谈话: ['talk', 'talk show', 'talk radio', 'phone-in', 'phone in', 'chat'],
    体育: ['sport', 'sports', 'football', 'soccer', 'basketball'],
    文艺: ['culture', 'cultural', 'art', 'arts', 'literature', 'theatre', 'theater', 'poetry'],
    经济: ['business', 'finance', 'financial', 'economy', 'economics', 'stock', 'market'],
    交通: ['traffic', 'travel', 'transport', 'road'],
    故事: ['story', 'stories', 'drama', 'audiobook', 'audio book', 'comedy', 'books', 'kids', 'children'],
    生活: ['lifestyle', 'life', 'health', 'food', 'cooking', 'family', 'home'],
    乡村: ['rural', 'countryside', 'farm', 'agriculture'],
    教育: ['education', 'educational', 'university', 'college', 'school', 'science', 'lecture'],
    民族: ['ethnic', 'traditional', 'regional', 'local', 'world']
  }

  const tagMatches = (s: RadioStation, tag: string): boolean => {
    if (!tag) return true
    const hay = `${s.tags || ''} ${s.name || ''} ${(s as any).category || ''}`.toLowerCase()
    if (hay.includes(tag.toLowerCase())) return true
    const aliases = TAG_ALIASES[tag] || []
    return aliases.some(a => hay.includes(a))
  }

  const filterLocalByTag = (tag: string): RadioStation[] => {
    const invalidUUIDs = getInvalidUUIDs()
    return sourceStations.value
      .filter(s => !invalidUUIDs.has(s.stationuuid))
      .filter(playableInEnv)
      .filter(s => tagMatches(s, tag))
      .map(s => ({ ...s, allUrls: [s.url] }))
  }

  // ---------- 全球分类：把所有已拉到的国家分片也算进来 ----------
  // 只筛首屏精选的话，「全球 + 音乐」出来还是那几百个台；
  // 这里把 countryCache 里的分片全并进来，配合 prefetchAllCountries 边拉边补。
  const allCountryStations = computed<RadioStation[]>(() => {
    const seen = new Set<string>()
    const out: RadioStation[] = []
    for (const list of Object.values(countryCache.value)) {
      for (const s of list) {
        const key = s.stationuuid || s.url
        if (!key || seen.has(key)) continue
        seen.add(key)
        out.push(s)
      }
    }
    return out
  })

  const categoryGlobalStations = computed<RadioStation[]>(() => {
    const tag = currentCategory.value
    if (appMode.value !== 'global' || !tag) return []
    const seen = new Set<string>()
    const out: RadioStation[] = []
    const pool = [...sourceStations.value, ...allCountryStations.value]
    for (const s of pool) {
      const key = s.stationuuid || s.url
      if (!key || seen.has(key)) continue
      if (!playableInEnv(s)) continue
      if (!tagMatches(s, tag)) continue
      seen.add(key)
      out.push({ ...s, allUrls: [s.url] })
    }
    return out
  })

  // 全量分片预取：并发有限，已缓存的直接跳过；用户切到「全球 + 某分类」时才触发
  const allCountriesLoading = ref(false)
  const countriesDone = ref(0)
  const countriesTotal = ref(0)
  const prefetchAllCountries = async (concurrency = 6) => {
    if (allCountriesLoading.value) return
    const codes = Array.from(
      new Set(
        globalStations
          .map(s => (s.countrycode || '').toUpperCase())
          .filter(Boolean)
      )
    )
    const todo = codes.filter(c => !countryCache.value[c])
    if (todo.length === 0) return
    allCountriesLoading.value = true
    countriesTotal.value = todo.length
    countriesDone.value = 0
    let cursor = 0
    try {
      const worker = async () => {
        while (cursor < todo.length) {
          const code = todo[cursor++]
          await loadCountryStations(code)
          countriesDone.value++
        }
      }
      await Promise.all(Array.from({ length: Math.min(concurrency, todo.length) }, worker))
    } finally {
      allCountriesLoading.value = false
    }
  }

  // ---------- 核心数据加载 ----------
  // 本地台标可能只是兜底的生成式徽标（data:image/svg），拿到真台标就该替换
  const isGeneratedLogo = (f?: string) => !f || f.startsWith('data:image/svg')

  // 本地源直接出列表：不等任何网络请求，保证首屏秒开
  const buildLocalList = (list: RadioStation[] = sourceStations.value): RadioStation[] =>
    list.filter(playableInEnv).map(s => ({ ...s, allUrls: [s.url] }))

  // 后台用 API 补台标/标签：只补字段，不新增台、不改地址
  // 境外 API 在国内经常超时，补不上也绝不影响列表可用
  const enrichFromApi = async (list: RadioStation[], params: RadioSearchParams): Promise<void> => {
    try {
      const apiStations = await radioAPI.searchStations(params)
      if (!apiStations || apiStations.length === 0) return
      const byName = new Map<string, RadioStation>()
      for (const s of apiStations) {
        if (s && s.name) byName.set(s.name.trim(), s)
      }
      for (const local of list) {
        const hit = byName.get((local.name || '').trim())
        if (!hit) continue
        if (isGeneratedLogo(local.favicon) && hit.favicon) local.favicon = hit.favicon
        if (!local.tags && hit.tags) local.tags = hit.tags
        if (!local.codec && hit.codec) local.codec = hit.codec
        if (!local.bitrate && hit.bitrate) local.bitrate = hit.bitrate
      }
    } catch {
      /* 外网不通就不补，列表照常可用 */
    }
  }

  const filteredStations = computed(() => {
    let filtered = stations.value
    // 巡检判定无响应的先收起来（用户点「显示已隐藏」时才放出来）
    const hidden = healthStore.hiddenUUIDs.value
    if (!showHidden.value && hidden.size > 0) {
      filtered = filtered.filter(s => !hidden.has(s.stationuuid))
    }
    // 中国模式只留国内（含港澳台）；全球模式不做国家级过滤
    if (appMode.value === 'cn') {
      filtered = filtered.filter(
        s => s.countrycode === 'CN' || (s.country || '').toLowerCase().includes('china')
      )
    }
    // 网页端（https）播不了 http 流，直接不列出，避免「搜出来点不动」
    filtered = filtered.filter(playableInEnv)
    if (searchQuery.value) {
      const q = searchQuery.value.toLowerCase().trim()
      filtered = filtered.filter(s =>
        s.name.toLowerCase().includes(q) ||
        s.country.toLowerCase().includes(q) ||
        s.tags.toLowerCase().includes(q) ||
        (s.language && s.language.toLowerCase().includes(q)) ||
        (s.state && s.state.toLowerCase().includes(q))
      )
    }
    if (selectedCountry.value) {
      filtered = filtered.filter(s => s.countrycode === selectedCountry.value)
    }
    if (selectedLanguage.value) {
      filtered = filtered.filter(s => s.language?.toLowerCase().includes(selectedLanguage.value.toLowerCase()))
    }
    if (selectedTag.value) {
      filtered = filtered.filter(s => s.tags.toLowerCase().includes(selectedTag.value.toLowerCase()))
    }
    return filtered
  })

  const searchStations = async (query?: string, signal?: AbortSignal) => {
    if (query) searchQuery.value = query
    error.value = null
    isLoading.value = true

    // 先在本地清单里同步过滤：不等任何境外接口，搜索框一敲就有结果
    const invalidUUIDs = getInvalidUUIDs()
    let localFiltered = sourceStations.value
      .filter(s => !invalidUUIDs.has(s.stationuuid))
      .filter(playableInEnv)
    const hidden = healthStore.hiddenUUIDs.value
    if (!showHidden.value && hidden.size > 0) {
      localFiltered = localFiltered.filter(s => !hidden.has(s.stationuuid))
    }
    if (searchQuery.value) {
      const q = searchQuery.value.toLowerCase().trim()
      localFiltered = localFiltered.filter(s =>
        s.name.toLowerCase().includes(q) ||
        (s.country || '').toLowerCase().includes(q) ||
        (s.tags || '').toLowerCase().includes(q) ||
        (s.state || '').toLowerCase().includes(q)
      )
    }
    if (selectedCountry.value) {
      localFiltered = localFiltered.filter(s => s.countrycode === selectedCountry.value)
    }
    if (selectedLanguage.value) {
      localFiltered = localFiltered.filter(s => s.language?.toLowerCase().includes(selectedLanguage.value.toLowerCase()))
    }
    if (selectedTag.value) {
      localFiltered = localFiltered.filter(s => s.tags.toLowerCase().includes(selectedTag.value.toLowerCase()))
    }
    stations.value = localFiltered
    isLoading.value = false
    if (localFiltered.length === 0) {
      toastStore.showInfo(appMode.value === 'cn' ? '没有找到匹配的国内电台' : '没有找到匹配的电台')
    }
    scheduleProbe(localFiltered, 800)

    // 后台再去 API 补台标/码率：只补字段，不加台、不改地址
    // 绝不把 API 的地址加进列表，那些地址没实测过，混进来就是「搜出来点不动」的源头
    try {
      // 只补台标/码率，不新增台；全球模式不限定国家，让同名台能匹配上
      const params: any = { limit: 100, hidebroken: true }
      if (appMode.value === 'cn') params.countrycode = 'CN'
      if (searchQuery.value) params.name = searchQuery.value
      if (selectedCountry.value) params.countrycode = selectedCountry.value
      if (selectedLanguage.value) params.language = selectedLanguage.value
      if (selectedTag.value) params.tag = selectedTag.value
      const apiResults = await radioAPI.searchStations(params, signal)
      const byName = new Map<string, RadioStation>()
      for (const api of apiResults || []) {
        if (api && api.name) byName.set(api.name.trim(), api)
      }
      for (const local of stations.value) {
        const hit = byName.get((local.name || '').trim())
        if (!hit) continue
        if (isGeneratedLogo(local.favicon) && hit.favicon) local.favicon = hit.favicon
        if (!local.bitrate && hit.bitrate) local.bitrate = hit.bitrate
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        console.warn('搜索增强接口不可用，已忽略（本地结果已出）')
      }
    }
    return stations.value
  }

  // 热门 / 最新：全部取自本地实测清单，不再等境外 API（首页与「随机」都靠它兜底）
  const loadTopStations = async () => {
    isLoading.value = true
    try {
      topStations.value = buildLocalList().slice(0, 60)
    } finally {
      isLoading.value = false
      scheduleProbe(topStations.value)
    }
  }

  const loadLatestStations = async () => {
    isLoading.value = true
    try {
      latestStations.value = buildLocalList().slice(0, 60)
    } finally {
      isLoading.value = false
      scheduleProbe(latestStations.value)
    }
  }

  const loadChinaStations = async () => {
    isLoading.value = true
    try {
      // 本地源全部实测可播，直接出列表；境外 API 只做后台补图标，不阻塞首屏
      chinaStations.value = buildLocalList()
    } finally {
      isLoading.value = false
      // 全量健康巡检放后台：只探到期的（新台必探、死台 3 小时后重探、活台 24 小时内不重复探）
      void healthStore.sweep(chinaStations.value)
    }
    // 全球清单自带台标/标签/码率，只有国内清单需要后台补图标
    if (appMode.value === 'cn') {
      void enrichFromApi(chinaStations.value, { countrycode: 'CN', limit: 100, hidebroken: true })
    }
  }

  const loadCategoryStations = async (tag: string) => {
    if (!tag) {
      categoryStations.value = []
      return
    }
    isLoading.value = true
    currentCategory.value = tag
    try {
      // 本地过滤先出结果，不等网络
      categoryStations.value = filterLocalByTag(tag)
      if (categoryStations.value.length === 0) {
        toastStore.showInfo(`本地暂无“${tag}”分类，正在从网上找`)
      }
    } finally {
      isLoading.value = false
      scheduleProbe(categoryStations.value)
    }
    // 本地为空才去网上补，补到了再追加
    if (categoryStations.value.length === 0) {
      try {
        const apiStations = await radioAPI.searchStations({
          tag,
          ...(appMode.value === 'cn' ? { countrycode: 'CN' } : {}),
          limit: 50,
          hidebroken: true
        })
        const seen = new Set(categoryStations.value.map(s => s.url))
        const extra = apiStations
          .filter(a => a && a.tags && a.tags.includes(tag) && !seen.has(a.url))
          .map(a => ({ ...a, allUrls: [a.url] }))
        if (extra.length > 0) {
          categoryStations.value = [...categoryStations.value, ...extra]
          scheduleProbe(categoryStations.value)
        } else {
          toastStore.showInfo(`未找到国内“${tag}”分类的电台`)
        }
      } catch {
        toastStore.showInfo('网络不太好，暂时只有本地频道')
      }
    }
  }

  const loadProvinceStations = async (province: string) => {
    if (!province) {
      provinceStations.value = []
      return
    }
    isLoading.value = true
    try {
      // 按「省名 + 所辖城市名」在本地 271 台里匹配，零网络请求
      const keywords = [province, ...(PROVINCE_CITIES[province] || [])].filter(Boolean)
      const matched = localStations.filter(s =>
        keywords.some(k => s.name && s.name.includes(k))
      )
      provinceStations.value = buildLocalList(matched)
      if (provinceStations.value.length === 0) {
        toastStore.showInfo(`${province} 暂时没有收录的电台`)
      }
    } finally {
      isLoading.value = false
      scheduleProbe(provinceStations.value)
    }
  }

  const loadCountries = async () => {
    try {
      countries.value = await radioAPI.getCountries()
    } catch (err) {
      console.error('加载国家列表失败:', err)
    }
  }

  const loadLanguages = async () => {
    try {
      languages.value = await radioAPI.getLanguages()
    } catch (err) {
      console.error('加载语言列表失败:', err)
    }
  }

  const loadTags = async () => {
    try {
      tags.value = await radioAPI.getTags()
    } catch (err) {
      console.error('加载标签列表失败:', err)
    }
  }

  const getStationByUUID = async (uuid: string): Promise<RadioStation | null> => {
    const local = sourceStations.value.find(s => s.stationuuid === uuid)
    if (local) return { ...local, allUrls: [local.url] }
    try {
      const api = await radioAPI.getStationByUUID(uuid)
      if (api) return { ...api, allUrls: [api.url, api.url_resolved].filter(u => u) }
    } catch (err) {
      console.error('获取电台详情失败:', err)
    }
    return null
  }

  const resetSearch = () => {
    searchQuery.value = ''
    selectedCountry.value = appMode.value === 'cn' ? 'CN' : ''
    selectedLanguage.value = ''
    selectedTag.value = ''
    stations.value = []
  }

  const clearInvalid = () => {
    // 清掉全部临时标记与巡检记录，让所有台重新参与检测
    probeMap.value = {}
    healthStore.resetAll()
    loadChinaStations()
    loadTopStations()
    loadLatestStations()
    toastStore.showInfo('已清除失效标记，正在重新检测')
  }

  return {
    stations,
    topStations,
    latestStations,
    chinaStations,
    categoryStations,
    provinceStations,
    countries,
    languages,
    tags,
    isLoading,
    error,
    searchQuery,
    selectedCountry,
    selectedLanguage,
    selectedTag,
    currentCategory,
    appMode,
    setAppMode,
    sourceStations,
    countryCache,
    countryLoading,
    loadCountryStations,
    warmupCountries,
    // 全球分类（含已加载的全部分片）
    categoryGlobalStations,
    allCountryStations,
    prefetchAllCountries,
    allCountriesLoading: computed(() => allCountriesLoading.value),
    countriesDone: computed(() => countriesDone.value),
    countriesTotal: computed(() => countriesTotal.value),
    filteredStations,
    searchStations,
    loadTopStations,
    loadLatestStations,
    loadChinaStations,
    loadCategoryStations,
    loadProvinceStations,
    loadCountries,
    loadLanguages,
    loadTags,
    getStationByUUID,
    resetSearch,
    markInvalid,
    clearInvalid,
    // 无响应自动隐藏 / 恢复
    showHidden,
    hiddenCount: computed(() => healthStore.hiddenCount.value),
    hiddenUUIDs: computed(() => healthStore.hiddenUUIDs.value),
    healthRunning: computed(() => healthStore.running.value),
    healthChecked: computed(() => healthStore.checkedInRound.value),
    healthTotal: computed(() => healthStore.roundTotal.value),
    healthAborted: computed(() => healthStore.abortedByNetwork.value),
    recheckStation: (station: RadioStation) => healthStore.recheck(station),
    // 会给任意一批台排一次后台巡检（全球分片加载后调它，境外台也能自动隐藏/恢复）
    sweepStations: (list: RadioStation[]) => healthStore.sweep(list),
    probeMap,
    probing,
    probeList,
    reProbe,
    getProbeStatus
  }
})

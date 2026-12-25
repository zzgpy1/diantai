import axios, { AxiosInstance } from 'axios'
import { API_CONFIG } from '@/config'
import type { RadioStation, RadioSearchParams, Country, Language, Tag } from '@/types/radio'

interface ApiProvider {
  name: string
  baseURL: string
  isAvailable: boolean
}

// 单次业务请求超时

const REQUEST_TIMEOUT = 6000
// 节点健康探测超时（并发探测，谁先回来用谁）
const PROBE_TIMEOUT = 2500
// 首次请求最多等探测多久，超时就直接用当前节点，避免拖慢首屏
const PROBE_WAIT_LIMIT = 1200
// 缓存条目上限，超过整体清空，防止长时间运行内存膨胀
const MAX_CACHE_ENTRIES = 120

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

function isAbortError(error: any): boolean {
  return (
    error?.name === 'AbortError' ||
    error?.name === 'CanceledError' ||
    error?.code === 'ERR_CANCELED'
  )
}

class RadioAPI {
  private cache = new Map<string, { data: any; timestamp: number }>()
  private CACHE_TTL = 600000 // 10 分钟

  // 只保留实测可用的节点。nl1 / fr1 / us1 已下线，DNS 无法解析，不要放回来。
  private providers: ApiProvider[] = [
    { name: 'de1', baseURL: 'https://de1.api.radio-browser.info', isAvailable: true },
    { name: 'at1', baseURL: 'https://at1.api.radio-browser.info', isAvailable: true }
  ]

  private activeProvider: ApiProvider
  private axiosInstance: AxiosInstance
  private probePromise: Promise<void> | null = null
  private abortControllers: AbortController[] = []

  constructor() {
    this.activeProvider = this.providers[0]
    this.axiosInstance = this.createInstance(this.activeProvider, REQUEST_TIMEOUT)
    // 后台并发探测，不阻塞构造
    this.probePromise = this.probeProviders()
  }

  private createInstance(provider: ApiProvider, timeoutMs: number): AxiosInstance {
    return axios.create({
      baseURL: provider.baseURL,
      timeout: timeoutMs,
      headers: { 'User-Agent': 'GlobalRadio/2.0' }
    })
  }

  /**
   * 并发探测所有节点：谁先响应谁就是当前节点，失败的标记为不可用。
   * 相比原来的「失败就切下一个，每个等 15 秒」，最坏等待从 60 秒降到 2.5 秒。
   */
  private async probeProviders(): Promise<void> {
    const probes = this.providers.map(provider =>
      this.createInstance(provider, PROBE_TIMEOUT)
        .get('/json/stats')
        .then(res => {
          provider.isAvailable = res.status === 200
          return { provider, ok: res.status === 200 }
        })
        .catch(() => {
          provider.isAvailable = false
          return { provider, ok: false }
        })
    )

    const results = await Promise.all(probes)
    const fast = results.find(r => r.ok)
    if (fast) {
      this.activeProvider = fast.provider
      this.axiosInstance = this.createInstance(fast.provider, REQUEST_TIMEOUT)
      console.log(`API 节点已选定: ${fast.provider.name}`)
    } else {
      console.warn('所有 API 节点探测失败，沿用默认节点')
    }
  }

  /** 等探测结束，但最多等 PROBE_WAIT_LIMIT，超时就直接放行 */
  private async ensureReady(): Promise<void> {
    if (!this.probePromise) return
    await Promise.race([this.probePromise, sleep(PROBE_WAIT_LIMIT)])
  }

  /** 从可用池里挑一个还没试过的节点，当前节点优先 */
  private pickProvider(tried: Set<string>): ApiProvider | null {
    if (this.activeProvider.isAvailable && !tried.has(this.activeProvider.name)) {
      return this.activeProvider
    }
    const candidate = this.providers.find(p => p.isAvailable && !tried.has(p.name))
    if (candidate) return candidate
    // 全被标记不可用时，兜底再试一次默认节点，避免彻底无路可走
    return this.providers.find(p => !tried.has(p.name)) || null
  }

  /** 缓存键：对参数键排序，避免同样的查询因对象顺序不同而 miss */
  private cacheKey(endpoint: string, params?: any): string {
    const stable = (v: any): string => {
      if (v === null || v === undefined) return String(v)
      if (Array.isArray(v)) return `[${v.map(stable).join(',')}]`
      if (typeof v === 'object') {
        return `{${Object.keys(v)
          .sort()
          .map(k => `${JSON.stringify(k)}:${stable(v[k])}`)
          .join(',')}}`
      }
      return JSON.stringify(v)
    }
    return `${endpoint}:${stable(params)}`
  }

  private setCache(key: string, data: any): void {
    this.cache.set(key, { data, timestamp: Date.now() })
    if (this.cache.size > MAX_CACHE_ENTRIES) {
      this.cache.clear()
    }
  }

  private async requestWithRetry<T>(
    endpoint: string,
    params?: any,
    retries = 2,
    signal?: AbortSignal
  ): Promise<T> {
    await this.ensureReady()

    const key = this.cacheKey(endpoint, params)
    const cached = this.cache.get(key)
    if (cached && Date.now() - cached.timestamp < this.CACHE_TTL) {
      return cached.data as T
    }

    const tried = new Set<string>()
    let lastError: any

    for (let attempt = 0; attempt < Math.max(retries, 1); attempt++) {
      const provider = this.pickProvider(tried)
      if (!provider) break
      tried.add(provider.name)

      try {
        const instance = this.createInstance(provider, REQUEST_TIMEOUT)
        const response = await instance.get(`${endpoint}`, { params, signal })
        const data = response.data

        if (endpoint === API_CONFIG.endpoints.random && (!data || data.length === 0)) {
          throw new Error('Empty random response')
        }

        provider.isAvailable = true
        this.activeProvider = provider
        this.axiosInstance = instance
        this.setCache(key, data)
        return data as T
      } catch (error) {
        // 用户主动取消不是节点故障，直接抛出，不能污染节点健康状态
        if (isAbortError(error)) throw error

        lastError = error
        provider.isAvailable = false
        console.warn(
          `请求失败 [${provider.name}] (尝试 ${attempt + 1}/${retries}) 端点: ${endpoint}`,
          error
        )
        if (attempt < retries - 1) {
          await sleep(400 * Math.pow(2, attempt))
        }
      }
    }

    throw lastError || new Error('所有 API 节点均不可用')
  }

  cancelAllRequests() {
    this.abortControllers.forEach(ctrl => ctrl.abort())
    this.abortControllers = []
  }

  async searchStations(params: RadioSearchParams, signal?: AbortSignal): Promise<RadioStation[]> {
    const controller = new AbortController()
    if (signal) {
      signal.addEventListener('abort', () => controller.abort())
    }
    this.abortControllers.push(controller)
    try {
      return await this.requestWithRetry<RadioStation[]>(
        API_CONFIG.endpoints.search,
        params,
        2,
        controller.signal
      )
    } finally {
      const idx = this.abortControllers.indexOf(controller)
      if (idx !== -1) this.abortControllers.splice(idx, 1)
    }
  }

  async getTopStations(limit: number = 50): Promise<RadioStation[]> {
    return this.searchStations({ order: 'clickcount', limit, reverse: true, hidebroken: true })
  }

  async getLatestStations(limit: number = 50): Promise<RadioStation[]> {
    return this.searchStations({ order: 'name', limit, hidebroken: true })
  }

  async getRandomStations(limit: number = 30): Promise<RadioStation[]> {
    try {
      const result = await this.requestWithRetry<RadioStation[]>(
        `${API_CONFIG.endpoints.random}/${limit}`,
        undefined,
        2
      )
      if (!result || result.length === 0) {
        return this.getTopStations(limit)
      }
      return result
    } catch {
      return this.getTopStations(limit)
    }
  }

  async getStationsByCountry(countryCode: string, limit: number = 50): Promise<RadioStation[]> {
    try {
      return await this.requestWithRetry<RadioStation[]>(
        `${API_CONFIG.endpoints.byCountry}/${countryCode}`,
        { limit },
        2
      )
    } catch {
      console.warn('getStationsByCountry 失败，降级到 search')
      return this.searchStations({ countrycode: countryCode, limit, hidebroken: true })
    }
  }

  async getStationsByTag(tag: string, limit: number = 50): Promise<RadioStation[]> {
    return this.requestWithRetry<RadioStation[]>(`${API_CONFIG.endpoints.byTag}/${tag}`, { limit })
  }

  async getCountries(): Promise<Country[]> {
    return this.requestWithRetry<Country[]>(API_CONFIG.endpoints.countries)
  }

  async getLanguages(): Promise<Language[]> {
    return this.requestWithRetry<Language[]>(API_CONFIG.endpoints.languages)
  }

  async getTags(): Promise<Tag[]> {
    const tags = await this.requestWithRetry<Tag[]>(API_CONFIG.endpoints.tags)
    return tags.filter(t => t.stationcount > 10).slice(0, 100)
  }

  async getStationByUUID(uuid: string): Promise<RadioStation | null> {
    const stations = await this.requestWithRetry<RadioStation[]>(`/json/stations/byuuid/${uuid}`)
    return stations.length > 0 ? stations[0] : null
  }

  async recordClick(stationUuid: string): Promise<void> {
    try {
      await this.axiosInstance.get(`/json/url/${stationUuid}`)
    } catch {}
  }

  clearCache(): void {
    this.cache.clear()
  }
}

export const radioAPI = new RadioAPI()

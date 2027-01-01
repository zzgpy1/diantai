import { computed, ref } from 'vue'
import { probeAudioUrl } from '@/utils/audioProbe'
import type { RadioStation } from '@/types/radio'

/**
 * 电台健康巡检
 *
 * 目的：把「点了不出声」的台从列表里自动收起来，等它恢复了再自己冒出来。
 * 三条底线，都是为了不让网络抖动把本来能播的台整片干掉：
 *   1. 连续判死达到阈值后才隐藏，绝不因为一次超时就收台；
 *   2. 一轮里连续 N 条全部判死 → 认定是本机网络问题，本轮结果一律不采信；
 *   3. 整轮隐藏比例超过 15% → 判定网络异常，本轮不隐藏（只留记录）。
 * 隐藏只是「不展示」，台本身还在清单里，收藏、历史、详情页照样能播。
 */

type HealthState = 'ok' | 'dead'

interface HealthRec {
  st: HealthState
  /** 最后一次检测时间戳 */
  t: number
  /** 连续判死次数 */
  n: number
}

const KEY = 'radio_health_v2'
/** 24 小时内确认过能播的，不重复探 */
const OK_TTL = 24 * 3600 * 1000
/** 判死的台每 30 分钟给一次复活机会，探到能播就立刻回到列表 */
const DEAD_TTL = 30 * 60 * 1000
/** 连续判死几次才算死透：2 次。1 次就藏的话，源站抖一下、同 IP 连接被限，
 *  本来能播的台就被收起来了——用户反映的「正常台被藏」就是这类误判。 */
const CONFIRM = 2
const CONCURRENCY = 4
const TIMEOUT = 8000
/** 一轮里连续这么多条全死，就当本机网络出问题 */
const SUSPECT_STREAK = 8
/** 整轮隐藏比例上限，超过就认为网络异常 */
const HIDE_RATIO_LIMIT = 0.15

const records = ref<Record<string, HealthRec>>(load())
const running = ref(false)
const checkedInRound = ref(0)
const roundTotal = ref(0)
const lastRoundAt = ref(0)
/** 本轮是否因网络可疑而放弃隐藏 */
const abortedByNetwork = ref(false)

function load(): Record<string, HealthRec> {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return {}
    const obj = JSON.parse(raw)
    if (!obj || typeof obj !== 'object') return {}
    // 兼容旧结构、顺手清掉脏数据
    const out: Record<string, HealthRec> = {}
    for (const [k, v] of Object.entries(obj as Record<string, HealthRec>)) {
      if (!v || (v.st !== 'ok' && v.st !== 'dead')) continue
      out[k] = { st: v.st, t: Number(v.t) || 0, n: Number(v.n) || 0 }
    }
    return out
  } catch {
    return {}
  }
}

let saveTimer: ReturnType<typeof setTimeout> | undefined
function save() {
  if (saveTimer) return
  saveTimer = setTimeout(() => {
    saveTimer = undefined
    try {
      localStorage.setItem(KEY, JSON.stringify(records.value))
    } catch {
      /* 隐私模式下写不进去，内存里照样生效 */
    }
  }, 1500)
}

const sleep = (ms: number) => new Promise<void>(r => setTimeout(r, ms))

/** 当前应被自动隐藏的台 */
const hiddenUUIDs = computed<Set<string>>(() => {
  const now = Date.now()
  const set = new Set<string>()
  for (const [id, r] of Object.entries(records.value)) {
    if (r.st !== 'dead') continue
    if (r.n < CONFIRM) continue
    if (now - r.t > DEAD_TTL) continue // 过期了就不再隐藏，等下一轮重探
    set.add(id)
  }
  return set
})

const hiddenCount = computed(() => hiddenUUIDs.value.size)

/** 到期待探：0 优先（判死的快到期）、1 次优先（没探过的）、2（老 ok 复核） */
function priorityOf(station: RadioStation, now: number): number {
  const r = records.value[station.stationuuid]
  if (!r) return 1
  if (r.st === 'dead') return now - r.t > DEAD_TTL ? 0 : -1
  return now - r.t > OK_TTL ? 2 : -1
}

async function probeStation(station: RadioStation, timeout = TIMEOUT): Promise<boolean> {
  const urls = Array.from(
    new Set([station.url, station.url_resolved, ...(station.allUrls || [])].filter(Boolean) as string[])
  )
  for (const url of urls) {
    if (await probeAudioUrl(url, timeout)) return true
  }
  return false
}

/** 单条重测，用户点「重新检测」时用 */
async function recheck(station: RadioStation): Promise<boolean> {
  if (!station?.stationuuid) return false
  const ok = await probeStation(station)
  records.value[station.stationuuid] = {
    st: ok ? 'ok' : 'dead',
    t: Date.now(),
    n: ok ? 0 : (records.value[station.stationuuid]?.n || 0) + 1
  }
  save()
  return ok
}

let sweeping = false

/**
 * 后台整轮巡检。按优先级排队，页面切到后台时自动让路。
 * 每探完一台就立刻落库，这样判死的台马上收起来、恢复的台马上回列表；
 * 同时盯住两种异常：连续死一片、整轮死太多，一旦命中就把本轮判死的记录整体回滚。
 */
async function sweep(list: RadioStation[], opts: { force?: boolean } = {}) {
  if (sweeping) return
  const now = Date.now()
  const queue = list
    .filter(s => s && s.stationuuid)
    .map(s => ({ s, p: opts.force ? 0 : priorityOf(s, now) }))
    .filter(x => x.p >= 0)
    .sort((a, b) => a.p - b.p)
    .map(x => x.s)

  if (queue.length === 0) return

  sweeping = true
  running.value = true
  checkedInRound.value = 0
  roundTotal.value = queue.length
  abortedByNetwork.value = false

  let deadStreak = 0
  let suspect = false
  let cursor = 0
  /** 正在播的那台——探测会另开一条连接，很多 Icecast 限制单 IP 连接数，会被判死 */
  let playingUUID = ''
  try {
    const { usePlayerStore } = await import('./player')
    playingUUID = usePlayerStore().currentStation?.stationuuid || ''
  } catch {
    /* 还没初始化播放器就跳过这层保护 */
  }
  /** 本轮判死前的原状态，用于熔断回滚 */
  const snapshot: Record<string, HealthRec | undefined> = {}
  const roundDead: string[] = []

  const rollback = () => {
    for (const id of roundDead) {
      const prev = snapshot[id]
      if (prev) records.value[id] = prev
      else delete records.value[id]
    }
    roundDead.length = 0
  }

  try {
    const worker = async () => {
      while (cursor < queue.length) {
        const station = queue[cursor++]
        // 用户正在听的这台不探，免得同 IP 第二条连接被源站拒掉、把好台判死
        if (playingUUID && station.stationuuid === playingUUID) continue
        // 页面在后台就等着，别偷偷耗流量
        while (typeof document !== 'undefined' && document.hidden) {
          await sleep(1200)
        }
        const ok = await probeStation(station)
        const id = station.stationuuid
        const prev = records.value[id]

        if (ok) {
          deadStreak = 0
          suspect = false
          abortedByNetwork.value = false
          records.value[id] = { st: 'ok', t: Date.now(), n: 0 }
          const i = roundDead.indexOf(id)
          if (i >= 0) roundDead.splice(i, 1)
        } else {
          deadStreak++
          // 连续死一片 → 本机网络/代理出问题的可能性远大于这些台同时挂了
          if (deadStreak >= SUSPECT_STREAK) {
            suspect = true
            abortedByNetwork.value = true
            rollback()
          }
          if (!suspect) {
            if (!(id in snapshot)) snapshot[id] = prev
            records.value[id] = {
              st: 'dead',
              t: Date.now(),
              n: (prev && prev.st === 'dead' ? prev.n : 0) + 1
            }
            if (!roundDead.includes(id)) roundDead.push(id)
            // 样本够大后按比例熔断：整轮藏掉一成半以上，基本不是台的问题
            if (checkedInRound.value >= 20 && roundDead.length / checkedInRound.value > HIDE_RATIO_LIMIT) {
              suspect = true
              abortedByNetwork.value = true
              rollback()
            }
          }
        }

        checkedInRound.value++
        save()
        await sleep(50)
      }
    }
    await Promise.all(Array.from({ length: Math.min(CONCURRENCY, queue.length) }, worker))
  } finally {
    sweeping = false
    running.value = false
  }

  lastRoundAt.value = Date.now()
  save()
}

/** 清空全部健康记录，让所有台重新参与巡检 */
function resetAll() {
  records.value = {}
  lastRoundAt.value = 0
  save()
}

export function useHealthStore() {
  return {
    records,
    running,
    checkedInRound,
    roundTotal,
    lastRoundAt,
    abortedByNetwork,
    hiddenUUIDs,
    hiddenCount,
    sweep,
    recheck,
    resetAll
  }
}

export interface GeneratedIcon {
  /** 台标上显示的 1-4 个字符，可以为空表示用问号 */
  text: string
  /** 渐变色起止 */
  from: string
  to: string
  /** 文字颜色 */
  fg: string
}

/**
 * 徽标调色板。都选了饱和度中等、明度偏深的品牌色，
 * 白字在 46px 的卡片尺寸下对比足够，不会糊。
 */
const palettes: Array<{ from: string; to: string; fg: string }> = [
  { from: '#E8503A', to: '#B7271A', fg: '#FFFFFF' },
  { from: '#F08A24', to: '#C25C08', fg: '#FFFFFF' },
  { from: '#E0A211', to: '#B07406', fg: '#FFFFFF' },
  { from: '#3FA45B', to: '#1E7A3C', fg: '#FFFFFF' },
  { from: '#219E96', to: '#0C6C68', fg: '#FFFFFF' },
  { from: '#2E86C9', to: '#155C93', fg: '#FFFFFF' },
  { from: '#5566D6', to: '#33419E', fg: '#FFFFFF' },
  { from: '#8659C9', to: '#5B329C', fg: '#FFFFFF' },
  { from: '#C64E8E', to: '#962B69', fg: '#FFFFFF' },
  { from: '#6C7A89', to: '#44505C', fg: '#FFFFFF' },
  { from: '#B4522F', to: '#84341A', fg: '#FFFFFF' },
  { from: '#197A72', to: '#0B4F4A', fg: '#FFFFFF' }
]

const getStringHash = (str: string): number => {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i)
    hash = hash & hash
  }
  return Math.abs(hash)
}

/**
 * 从台名里提炼适合做徽标的字：
 * 中国之声 -> 中国 / 经济之声 -> 经济 / CCTV-1综合伴音 -> CCTV1 / 山西交通广播FM88.0 -> 山西
 */
export const badgeText = (name: string): string => {
  let s = (name || '').trim()
    .replace(/[（(][^)）]*[)）]/g, '')
    .replace(/FM\s?[\d.]+/gi, '')
    .replace(/AM\s?[\d.]+/gi, '')
    .replace(/[\s·・|]+/g, '')
    .replace(/(伴音|广播电台|广播|电台|频率|之声|频道|综合)+$/g, '')
    .trim()

  const latin = s.match(/^[A-Za-z0-9+.\-]{2,}/)
  if (latin) {
    const t = latin[0].replace(/[^A-Za-z0-9+]/g, '').toUpperCase()
    if (t.length >= 2) return t.slice(0, 6)
  }
  const han = s.match(/[\u4e00-\u9fa5]+/)
  if (han) return han[0].slice(0, 2)
  return s.slice(0, 2) || '?'
}

export const generateStationIcon = (stationName: string): GeneratedIcon => {
  // 央视系统一走央视红，避免同一组台徽标五颜六色
  const p = /cctv/i.test(stationName)
    ? palettes[0]
    : palettes[getStringHash(stationName) % palettes.length]
  return { text: badgeText(stationName), from: p.from, to: p.to, fg: p.fg }
}

/**
 * 生成 SVG 数据 URL 作为兜底台标。
 * 无官方台标的多为地市/县市级广播，做成"地方台徽标"的样子：
 * 台名（地名）在上、下方三道广播信号波纹，圆角方形底。
 */
export const generateIconDataUrl = (stationName: string): string => {
  const icon = generateStationIcon(stationName)
  const len = icon.text.length
  const fontSize = len <= 1 ? 36 : len === 2 ? 29 : len === 3 ? 24 : len === 4 ? 20 : 16
  const letterSpacing = len >= 5 ? -1.5 : 0
  // 信号波纹：三道同心半圆，越外越淡
  const wave = (r: number, op: number) =>
    `<path d="M${48 - r} 88 A${r} ${r} 0 0 1 ${48 + r} 88" fill="none" stroke="${icon.fg}" ` +
    `stroke-opacity="${op}" stroke-width="3" stroke-linecap="round"/>`
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="0.7" y2="1">` +
    `<stop offset="0" stop-color="${icon.from}"/><stop offset="1" stop-color="${icon.to}"/>` +
    `</linearGradient></defs>` +
    `<rect width="96" height="96" rx="28" fill="url(#g)"/>` +
    `<rect x="2.5" y="2.5" width="91" height="91" rx="26" fill="none" stroke="#FFFFFF" stroke-opacity="0.18" stroke-width="2"/>` +
    wave(11, 0.62) +
    wave(18, 0.4) +
    wave(25, 0.22) +
    `<text x="48" y="38" fill="${icon.fg}" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Noto Sans SC,sans-serif" ` +
    `font-size="${fontSize}" font-weight="700" letter-spacing="${letterSpacing}" text-anchor="middle" dominant-baseline="central">` +
    `${icon.text.replace(/[<>&]/g, '')}</text></svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

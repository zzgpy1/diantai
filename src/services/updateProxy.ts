/**
 * 更新下载走的代理（仅桌面端用得上）。
 * 国内直连 GitHub 常常只有几十 KB/s，填上自己的代理（如 http://192.168.1.175:7890）
 * 就能满速；一旦填了代理，直连也会排在公共中转前面，免得被中转限速。
 */
const PROXY_KEY = 'diantai.update_proxy'

export const getUpdateProxy = (): string => {
  try {
    return localStorage.getItem(PROXY_KEY) || ''
  } catch {
    return ''
  }
}

export const setUpdateProxy = (value: string): void => {
  try {
    const v = (value || '').trim()
    if (v) localStorage.setItem(PROXY_KEY, v)
    else localStorage.removeItem(PROXY_KEY)
  } catch {
    /* 隐私模式下写不进去，忽略 */
  }
}

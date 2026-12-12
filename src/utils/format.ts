/**
 * 将用毫秒表示时长，格式化为多少分钟、秒
 * @param ms 毫秒数
 * @returns 格式化后的时间字符串
 */
export function formatDurationMs(ms: number): string {
  if (ms == undefined) return ''
  const s = Math.floor(ms / 1000);
  // 小于 60 秒，直接显示秒数
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const r = s % 60;
  // 大于等于 60 秒，显示分钟数，若有余数则同时显示秒数
  return r === 0 ? `${m}m` : `${m}m ${r}s`;
}

/**
 * 将用秒表示的时长，格式化为：xx毫秒 、 xx秒、xx分xx秒
 * @param seconds - 执行时长（秒）
 * @returns 格式化后的时间字符串
 */
export function formatToolDurationSeconds(seconds: number): string {
  if (seconds < 1) return `${Math.round(seconds * 1000)}ms`
  if (seconds < 60) return `${Math.round(seconds * 10) / 10}s`
  const mins = Math.floor(seconds / 60)
  const secs = Math.round(seconds % 60)
  return `${mins}m ${secs}s`
}

/**
 * 格式化时间
 * @param timestamp 时间戳（毫秒）
 * @param opts 配置
 * @param opts.date 只返回日期部分
 * @param opts.time 只返回时间部分
 * @return 日期部分 | 时间部分 | 日期+时间
 */
export function formatTime(timestamp: number, opts?: {date?: boolean, time?: boolean}): string {
  const _ = new Date(timestamp)
  if (!_.getTime()) return ''
  if (opts?.date) return _.toLocaleDateString('default', {year: 'numeric', month: 'numeric', day: 'numeric'})
  else if (opts?.time) return _.toLocaleTimeString('default', {hour: '2-digit', minute: '2-digit', second: '2-digit' })
  return _.toLocaleString('default')
}

/**
 * 格式化 token 数量显示
 * 大于 1M 显示为 x.xM，大于 1k 显示为 x.xk，否则显示原始数字
 */
export function formatTokens(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M'
  if (n >= 1_000) return (n / 1_000).toFixed(1) + 'K'
  return String(n)
}

/**
 * 格式化文件大小
 */
export function formatSize(n: number): string {
  if (!Number.isFinite(n)) return ''
  if (n >= 1024 ** 3) return (n / 1024 ** 3).toFixed(1) + 'GB'
  if (n >= 1024 ** 2) return (n / 1024 ** 2).toFixed(1) + 'MB'
  if (n >= 1024) return (n / 1024).toFixed(1) + 'KB'
  return n + 'B'
}

// 格式化费用
export function formatCost(n: number): string {
  if (n === 0) return '$0.00'
  if (n < 0.01) return '<$0.01'
  return '$' + n.toFixed(2)
}

/**
 * 格式化字节
 * @param value 字节数
 * @param [placeholder='-'] 无数据时的占位符
 * @return xxB ~ xxTB
 */
export function formatBytes(value?: number | null, placeholder = '-'): string {
  if (value == null || !Number.isFinite(value)) return placeholder
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  let size = value
  let unit = 0
  while (size >= 1024 && unit < units.length - 1) {
    size /= 1024
    unit += 1
  }
  return `${Number(size.toFixed(2))} ${units[unit]}`
}

/**
 * 序列化百分比
 * @param value
 * @return "{value 固定1位小数}%"
 */
export function formatPercent(value?: number | null): string {
  return value == null || !Number.isFinite(value) ? '-' : `${value.toFixed(1)}%`
}

/**
 * 将用秒表示的时长，格式化为：xx天xx时、xx时xx分、xx分
 * @param seconds 时长（秒）
 * @param [placeholder='-'] 无数据时的占位符
 */
export function formatDuration(seconds?: number | null, placeholder = '-'): string {
  if (seconds == null || !Number.isFinite(seconds)) return placeholder
  const days = Math.floor(seconds / 86400)
  const hours = Math.floor((seconds % 86400) / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  if (days > 0) return `${days}d ${hours}h`
  if (hours > 0) return `${hours}h ${minutes}m`
  return `${minutes}m`
}

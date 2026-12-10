/**
 * 缓存命中率
 * @param d
 * @param d.input_tokens 输入 Token
 * @param d.cache_read_tokens 缓存读取 Token
 */
export function cacheHitRate(d: { input_tokens: number; cache_read_tokens: number }): string {
  const total = d.input_tokens + d.cache_read_tokens
  if (total === 0) return '--'
  return ((d.cache_read_tokens / total) * 100).toFixed(1) + '%'
}

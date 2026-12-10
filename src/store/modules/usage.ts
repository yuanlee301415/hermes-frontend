/*
* 用量 Store
* */
import { defineStore } from 'pinia'
import { type UsageStatsResponse, getUsageStatsApi } from '@/api/sessions.ts'

// 模型用量
interface ModelUsage {
  // 模型名称
  model: string
  // 输入 Token
  inputTokens: number
  // 输入 Token
  outputTokens: number
  // 缓存读取 Token
  cacheTokens: number
  // 总 Token
  totalTokens: number
  visualTokens: number
  // 会话数
  sessions: number
  // 颜色
  color: string
  // 输入占比
  inputPercent: number
  // 输入占比
  outputPercent: number
  // 缓存占比
  cachePercent: number
}

// 每日用量
interface DailyUsage {
  date: string
  input_tokens: number
  output_tokens: number
  cache_read_tokens: number
  cache_write_tokens: number
  sessions: number
  cost: number
  visualTokens: number
  inputPercent: number
  outputPercent: number
  cachePercent: number
}

// 模型颜色
const MODEL_COLORS = [
  '#4fd1c5',
  '#63b3ed',
  '#f6ad55',
  '#b794f4',
  '#68d391',
  '#fc8181',
  '#f687b3',
  '#90cdf4',
  '#fbd38d',
  '#9ae6b4',
]

function normalizeModel(model: string | null | undefined): string {
  const trimmed = (model || '').trim()
  return trimmed || 'unknown'
}

// 百分比
function percent(part: number, total: number): number {
  if (total <= 0) return 0
  return Math.round(part * 10000 / total) / 100
}

function getModelColor(model: string): string {
  const normalized = normalizeModel(model)
  let hash = 0
  for (let i = 0; i < normalized.length; i += 1) {
    hash = ((hash << 5) - hash) + normalized.charCodeAt(i)
    hash |= 0
  }
  return MODEL_COLORS[Math.abs(hash) % MODEL_COLORS.length]
}

export const useUsageStore = defineStore('usageStore', () => {
  const loading = ref(false)
  // 用量详情
  const stats = ref<UsageStatsResponse | null>(null)
  const hasData = computed(() => !!stats.value && stats.value.total_sessions > 0)
  // 输入总 Token
  const totalInputTokens = computed(() => stats.value?.total_input_tokens ?? 0)
  // 输出总 Token
  const totalOutputTokens = computed(() => stats.value?.total_output_tokens ?? 0)
  // 总 Token
  const totalTokens = computed(() => totalInputTokens.value + totalOutputTokens.value)
  // 会话数
  const totalSessions = computed(() => stats.value?.total_sessions ?? 0)
  // 缓存读取总 Token
  const totalCacheTokens = computed(() => stats.value?.total_cache_read_tokens ?? 0)
  // 缓存命中率
  const cacheHitRate = computed(() => {
    const total = totalInputTokens.value + totalCacheTokens.value
    if (total === 0) return null
    return ((totalCacheTokens.value / total) * 100)
  })
  // 费用
  const estimatedCost = computed(() => stats.value?.total_cost ?? 0)

  // 模型用量
  const modelUsage = computed<ModelUsage[]>(() => {
    if (!stats.value) return []
    return stats.value.model_usage.map(m => {
      const model = normalizeModel(m.model)
      const totalTokens = m.input_tokens + m.output_tokens
      const visualTokens = totalTokens + m.cache_read_tokens
      return {
        model,
        inputTokens: m.input_tokens,
        outputTokens: m.output_tokens,
        cacheTokens: m.cache_read_tokens,
        totalTokens,
        visualTokens,
        sessions: m.sessions,
        color: getModelColor(model),
        inputPercent: percent(m.input_tokens, visualTokens),
        outputPercent: percent(m.output_tokens, visualTokens),
        cachePercent: percent(m.cache_read_tokens, visualTokens),
      }
    }).sort((a, b) => b.visualTokens - a.visualTokens)
  })

  // 日均会话数
  const avgSessionsPerDay = computed(() => {
    if (!stats.value || stats.value.daily_usage.length === 0) return 0
    const daysWithActivity = stats.value.daily_usage.filter(d => d.sessions > 0).length
    const days = Math.max(0, daysWithActivity)
    return totalSessions.value / days
  })

  // 获取用量
  async function fetchUsage(days = 30) {
    loading.value = true
    try {
      stats.value = await getUsageStatsApi(days)
    } catch (e) {
      console.error(e)
    } finally {
      loading.value = false
    }
  }

  // 每日用量
  const dailyUsage = computed<DailyUsage[]>(() => (stats.value?.daily_usage ?? []).map(d => {
    const visualTokens = d.input_tokens + d.output_tokens + d.cache_read_tokens
    return {
      ...d,
      visualTokens,
      inputPercent: percent(d.input_tokens, visualTokens),
      outputPercent: percent(d.output_tokens, visualTokens),
      cachePercent: percent(d.cache_read_tokens, visualTokens),
    }
  }))

  return {
    loading,
    stats,
    hasData,
    totalInputTokens,
    totalOutputTokens,
    totalTokens,
    totalCacheTokens,
    totalSessions,
    cacheHitRate,
    estimatedCost,
    avgSessionsPerDay,
    modelUsage,
    dailyUsage,

    fetchUsage
  }
})

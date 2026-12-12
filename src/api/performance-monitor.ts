/*
* 性能监控 API
* */
import { request } from './client.ts'

export interface ProcessUsage {
  pid: number
  role: 'web' | 'broker' | 'worker'
  profile?: string
  running: boolean
  cpuPercent: number
  memoryRssBytes: number
  command?: string
  error?: string
}

export interface PerformanceRuntimeSnapshot {
  // 更新时间（毫秒时间戳）
  timestamp: number
  // 系统
  system: {
    platform: string
    arch: string
    // 运行时长（秒）
    uptimeSeconds: number
    cpuCount: number
    cpuPercent: number
    loadAverage: number[]
    totalMemoryBytes: number
    freeMemoryBytes: number
    usedMemoryBytes: number
    memoryPercent: number
  }
  // Node 服务
  web: {
    pid: number
    uptimeSeconds: number
    memory: Record<string, number>
    cpuPercent: number
  }
  // Web UI
  bridge: {
    endpoint: string
    reachable: boolean
    error?: string
    broker: {
      running: boolean
      ready: boolean
      pid?: number
      process?: ProcessUsage
      restartScheduled: boolean
      restartAttempts: number
    }
    workers: Array<ProcessUsage & {
      endpoint?: string
      lastUsedAt?: number
      sessionCount: number
      runningSessionCount: number
    }>
    totalWorkerMemoryRssBytes: number
  }
  // 会话
  sessions: {
    active: number
    running: number
    byProfile: Record<string, number>
  }
}

// 获取性能监控数据
export async function getPerformanceRuntimeApi(): Promise<PerformanceRuntimeSnapshot> {
  return request<PerformanceRuntimeSnapshot>('api/hermes/performance/runtime')
}

/*
* 日志 API
* */

import { request } from '@/api/client.ts'
import { LogFile, LogEntry } from '@/models/Log.ts'

/**
 * 获取日志类型（文件）
 */
export async function getLogFilesApi(): Promise<LogFile[]> {
  const res = await request<{ files: LogFile[] }>('api/hermes/logs')
  return res.files
}

/**
 * 获取日志列表
 * @param name 日志类型（文件名称）
 * @param [params] 查询参数
 * @param [params.lines] 行数
 * @param [params.level] 级别
 * @param [params.session] *当前未使用*
 * @param [params.since] *当前未使用*
 */
export async function getLogsApi(name: LogFile['name'], params?: { lines?: number; level?: string; session?: string; since?: string }): Promise<LogEntry[]> {
  const query = new URLSearchParams()
  if (params?.lines) query.set('lines', String(params.lines))
  if (params?.level) query.set('level', params.level)
  if (params?.session) query.set('session', params.session)
  if (params?.since) query.set('since', params.since)
  const qs = query.toString()
  const res = await request<{ entries: (LogEntry | null)[] }>(`api/hermes/logs/${name}${qs ? `?${qs}` : ''}`)
  return res.entries.filter((e): e is LogEntry => e !== null)
}

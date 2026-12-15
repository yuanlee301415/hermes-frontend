import { request } from './client.ts'
import type { SessionCodingAgentId } from '@/models/Session.ts'

// 编程工具状态
export interface CodingAgentToolStatus {
  id: SessionCodingAgentId
  name: string
  provider: string
  command: string
  packageName: string
  installed: boolean
  version: string
  rawVersion: string
  error?: string
}

export interface CodingAgentsStatus {
  tools: CodingAgentToolStatus[]
}

export interface CodingAgentConfigScope {
  profile?: string | null
  provider?: string | null
}

// 编程工具配置文件
export interface CodingAgentConfigFileContent {
  key: string
  path: string
  absolutePath: string
  language: string
  content: string
  exists: boolean
  size: number
  profile: string
  provider: string
  rootDir: string
}

// 获取编程工具状态
export async function getCodingAgentsStatusApi(): Promise<CodingAgentsStatus> {
  return request<CodingAgentsStatus>('api/coding-agents', {
    method: 'get'
  })
}

// 获取编程工具配置文件
export async function getCodingAgentConfigFileApi(
  id: SessionCodingAgentId,
  key: string,
  scope: CodingAgentConfigScope = {}
): Promise<CodingAgentConfigFileContent> {
  const params = new URLSearchParams()
  if (scope.profile) params.set('profile', scope.profile)
  if (scope.provider) params.set('provider', scope.provider)
  const query = params.toString()
  return request<CodingAgentConfigFileContent>(
    `api/coding-agents/${id}/config-files/${encodeURIComponent(key)}${query ? `?${query}` : ''}`
  )
}

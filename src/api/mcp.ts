/*
* MCP API
* */

import {request} from '@/api/client.ts'
import { McpServerInfo } from '@/models/McpServer.ts'

export interface McpServersResponse {
  ok: boolean
  servers: McpServerInfo[]
  total_tools: number
  error?: string
}

export interface McpToolsResponse {
  ok: boolean
  results: Array<{
    server: string
    tools: Array<{
      name: string
      description: string
      input_schema: Record<string, unknown>
    }>
  }>
  error?: string
}

export interface McpServerConfig {
  command?: string
  args?: string[]
  url?: string
  env?: Record<string, string>
  headers?: Record<string, string>
  timeout?: number
  connect_timeout?: number
  enabled?: boolean
  transport?: 'stdio' | 'http' | 'sse'
  tools?: { include?: string[]; exclude?: string[] }
  prompts?: boolean
  resources?: boolean
}

// 获取 MCP 列表
export async function getMcpServersApi(): Promise<McpServersResponse> {
  return request<McpServersResponse>('api/hermes/mcp/servers')
}

/**
 * 重载 MCP 服务器
 * @param name 服务器名称
 */
export async function mcpReloadApi(name?: McpServerInfo['name']): Promise<{ ok: boolean; message?: string; error?: string }> {
  const query = name ? `?server=${encodeURIComponent(name)}` : ''
  return request(`api/hermes/mcp/reload${query}`, { method: 'POST' })
}

/**
 * 获取工具列表
 * @param server 服务器名称
 * @param raw 原始配置
 */
export async function getMcpToolsApi(server?: McpServerInfo['name'], raw?: boolean): Promise<McpToolsResponse> {
  const params = new URLSearchParams()
  if (server) params.set('server', server)
  if (raw) params.set('raw', '1')
  const query = params.toString() ? `?${params.toString()}` : ''
  return request<McpToolsResponse>(`api/hermes/mcp/tools${query}`)
}

/**
 * 测试工具
 * @param name 服务器名称
 */
export async function mcpServerTestApi(name: McpServerInfo['name']): Promise<{ ok: boolean; tools?: string[]; error?: string }> {
  return request(`api/hermes/mcp/servers/${encodeURIComponent(name)}/test`, { method: 'POST' })
}

/**
 * 更新服务器
 * @param name 服务器名称
 * @param config 配置
 */
export async function mcpServerUpdateApi(name: string, config: McpServerConfig): Promise<{ ok: boolean; error?: string }> {
  return request(`api/hermes/mcp/servers/${encodeURIComponent(name)}`, {
    method: 'PATCH',
    body: JSON.stringify({ config }),
  })
}

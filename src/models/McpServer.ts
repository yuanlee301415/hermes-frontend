/*
* MCP Model
* */

/**
 * MCP 配置
 */
export class McpServerConfig {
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

  constructor(_: McpServerConfig) {
    const {
      command, args, url, env, headers, timeout,
      connect_timeout, enabled, transport, tools,
      prompts, resources
    } = { ..._ }
    this.command = command
    this.args = args
    this.url = url
    this.env = env
    this.headers = headers
    this.timeout = timeout
    this.connect_timeout = connect_timeout
    this.enabled = enabled
    this.transport = transport
    this.tools = tools
    this.prompts = prompts
    this.resources = resources
  }
}

/**
 * MCP 工具
 */
export class ToolDetail {
  // 工具名称
  name: string
  // 工具描述
  description: string

  constructor(_: ToolDetail) {
    const { name, description } = { ..._ }
    this.name = name
    this.description = description
  }

  static from(list?: ToolDetail[]) {
    if (!list?.length) return []
    return list.map(_ => new this(_))
  }
}

/**
 * MCP 详情
 */
export class McpServerInfo {
  // 名称
  name: string
  // 传输协议
  transport: 'stdio' | 'http' | 'sse'
  // 已连接
  connected: boolean
  // 工具数量
  tools: number
  // 已注册工具
  tools_registered: number
  // 工具名称列表
  tool_names: string[]
  // 已注册工具名称
  tool_names_registered: string[]
  // 工具详情列表
  tool_details: ToolDetail[]
  // 错误
  error?: string | null
  // 原始配置
  raw_config: McpServerConfig

  constructor(_: McpServerInfo) {
    const {
      name, transport, connected, tools, tools_registered,
      tool_names, tool_names_registered, tool_details, error, raw_config
    } = { ..._ }
    this.name = name
    this.transport = transport
    this.connected = connected
    this.tools = tools
    this.tools_registered = tools_registered
    this.tool_names = tool_names
    this.tool_names_registered = tool_names_registered
    this.tool_details = ToolDetail.from(tool_details)
    this.error = error
    this.raw_config = raw_config
  }

  static from(list?: McpServerInfo[]) {
    if (!list?.length) return []
    return list.map(_ => new this(_))
  }
}

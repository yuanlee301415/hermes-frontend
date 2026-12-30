/*
* 配置 API
* */
import { request } from '@/api/client.ts'

export const PlatformKeys = {
  Telegram: 'telegram',
  Discord: 'discord',
  Slack: 'slack',
  WhatsApp: 'whatsapp',
  Matrix: 'matrix',
  Feishu: 'feishu',
  DingTalk: 'dingtalk',
  QQBot: 'qqbot',
  Weixin: 'weixin',
  WeCom: 'wecom'
} as const

export type PlatformKey = typeof PlatformKeys[keyof typeof PlatformKeys]
export type PlatformConfig = Record<string, unknown>

// 显示-设置
export interface DisplayConfig {
  // 紧凑模式
  compact?: boolean
  // 完成提示音
  bell_on_complete?: boolean
  // 完成弹窗通知
  notify_on_complete?: boolean
  // 显示推理过程
  show_reasoning?: boolean
  // 流式响应
  streaming?: boolean
  // 内联差异
  inline_diffs?: boolean
  // 显示费用
  show_cost?: boolean
}

// Agent-设置
export interface AgentConfig {
  // 最大轮次
  max_turns?: number
  // 网关超时
  gateway_timeout?: number
  // 重启排空超时
  restart_drain_timeout?: number
  // 工具执行策略
  tool_use_enforcement?: string
}

// Gateway 自动启动-设置
export interface GatewayAutoStartConfig {
  // 是否：自动启动 gateway
  enabled?: boolean
  // 白名单内的 profiles
  include?: string[]
  // 排除的 profiles
  exclude?: string[]
}

// 记忆-设置
export interface MemoryConfig {
  // 启用记忆
  memory_enabled?: boolean
  // 用户画像
  user_profile_enabled?: boolean
  // 记忆字符上限
  memory_char_limit?: number
  // 用户画像字符上限
  user_char_limit?: number
  // 写入审核
  write_approval?: boolean
}

// 上下文压缩-设置
export interface CompressionConfig {
  enabled?: boolean
  threshold?: number
  target_ratio?: number
  protect_last_n?: number
  protect_first_n?: number
}

// Skills-设置
export interface SkillsConfig {
  write_approval?: boolean
}

// 会话-设置
export interface SessionResetConfig {
  mode?: string
  idle_minutes?: number
  at_hour?: number
}

// 会话授权-设置
export interface ApprovalConfig {
  mode?: 'off' | 'manual'
  timeout?: number
}

// 设置
export interface AppConfig {
  display?: DisplayConfig
  agent?: AgentConfig
  gatewayAutoStart?: GatewayAutoStartConfig
  memory?: MemoryConfig
  compression?: CompressionConfig
  approvals?: ApprovalConfig
  skills?: SkillsConfig
  session_reset?: SessionResetConfig
  [PlatformKeys.Telegram]: PlatformConfig
  [PlatformKeys.Discord]: PlatformConfig
  [PlatformKeys.Slack]: PlatformConfig
  [PlatformKeys.WhatsApp]: PlatformConfig
  [PlatformKeys.Matrix]: PlatformConfig
  [PlatformKeys.Feishu]: PlatformConfig
  [PlatformKeys.DingTalk]: PlatformConfig
  [PlatformKeys.QQBot]: PlatformConfig
  [PlatformKeys.Weixin]: PlatformConfig
  [PlatformKeys.WeCom]: PlatformConfig
  platforms?: PlatformConfig
}

export interface WeixinQrCode {
  qrcode: string
  qrcode_url: string
}

export interface WeixinQrStatus {
  status: 'wait' | 'scaned' | 'scaned_but_redirect' | 'expired' | 'confirmed'
  account_id?: string
  token?: string
  base_url?: string
}

// 辅助模型任务
export interface AuxiliaryModelTask {
  key: string
  label: string
  default_timeout?: number
  default_download_timeout?: number
}

// 辅助模型设置
export interface AuxiliaryModelSettings {
  provider?: string
  model?: string
  base_url?: string
  api_key?: string
  timeout?: number
  download_timeout?: number
  extra_body?: Record<string, any>
}

// 辅助模型配置
export type AuxiliaryModelsConfig = Record<string, AuxiliaryModelSettings>

export interface AuxiliaryModelsResponse {
  tasks: AuxiliaryModelTask[]
  auxiliary: AuxiliaryModelsConfig
}

// 获取配置
export async function getConfigApi(sections?: string[]): Promise<AppConfig> {
  const query = sections ? `?sections=${sections.join(',')}` : ''
  return request<AppConfig>(`api/hermes/config${query}`)
}

// 更新配置
export async function updateConfigApi(section: string, values: Record<string, any>, options?: { restart?: boolean }): Promise<void> {
  await request(`api/hermes/config`, {
    method: 'PUT',
    body: JSON.stringify({ section, values, ...options })
  })
}

// 更新凭证
export async function updateCredentialsApi(platform: PlatformKey, values: Record<string, any>): Promise<void> {
  console.log('updateCredentialsApi:', { platform, values })
  await request('api/hermes/config/credentials', {
    method: 'PUT',
    body: JSON.stringify({ platform, values }),
  })
}

// 获取微信二维码
export async function fetchWeixinQrCodeApi(): Promise<WeixinQrCode> {
  return request<WeixinQrCode>('api/hermes/weixin/qrcode')
}

// 轮询微信二维码扫码状态
export async function pollWeixinQrStatusApi(qrcode: string): Promise<WeixinQrStatus> {
  return request<WeixinQrStatus>(`api/hermes/weixin/qrcode/status?qrcode=${encodeURIComponent(qrcode)}`)
}

// 保存微信凭证
export async function saveWeixinCredentialsApi(data: {
  account_id: string
  token: string
  base_url?: string
}): Promise<void> {
  await request('api/hermes/weixin/save', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

// 获取辅助模型
export async function getAuxiliaryModelsApi(): Promise<AuxiliaryModelsResponse> {
  return request<AuxiliaryModelsResponse>('api/hermes/config/auxiliary-models')
}

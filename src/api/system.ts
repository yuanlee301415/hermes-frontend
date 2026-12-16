/*
* 系统 API
* */
import { type SessionApiMode } from '@/models/Session.ts'
import { DEFAULT_PROFILE_NAME } from '@/constants/hardcoded.ts'
import { request } from './client.ts'

export interface AvailableModelGroup {
  provider: string   // credential pool key (e.g. "zai", "custom:subrouter.ai")
  label: string      // display name (e.g. "zai", "subrouter.ai")
  base_url: string
  models: string[]
  /** Full unfiltered model catalog for this provider, used to restore hidden WUI models. */
  available_models?: string[]
  api_key: string
  api_mode?: SessionApiMode
  builtin?: boolean
  /** Env var used by Hermes to override this provider's base URL. If present, the preset URL is editable. */
  base_url_env?: string
  /** 可选：模型 ID -> 元数据（preview/disabled/alias）。alias 仅用于 Web UI 展示。 */
  model_meta?: Record<string, { preview?: boolean; disabled?: boolean; alias?: string }>
}

export interface ProfileAvailableModels {
  profile: string
  default: string
  default_provider: string
  groups: AvailableModelGroup[]
}

export interface ModelVisibilityRule {
  mode: 'all' | 'include'
  models: string[]
}

export type ModelVisibility = Record<string, ModelVisibilityRule>

export type CustomModels = Record<string, string[]>

export interface AvailableModelsResponse {
  default: string
  default_provider: string
  groups: AvailableModelGroup[]
  allProviders: AvailableModelGroup[]
  profiles?: ProfileAvailableModels[]
  /** Web UI-only display aliases keyed by provider -> canonical model ID. */
  model_aliases?: Record<string, Record<string, string>>
  model_visibility?: ModelVisibility
  custom_models?: CustomModels
}

// 版本预览 Tag
export interface PreviewTag {
  name: string
  sha: string
}

// 版本预览 状态
export interface PreviewStatus {
  // 预览路径
  preview_dir: string
  // 仓库就绪
  has_package: boolean
  // 安装依赖
  installed: boolean
  // 运行状态
  running: boolean
  // PID
  pid: number | null
  // 当前 Tag
  current_tag: string
  // 预览地址
  frontend_url: string
  // 预览数据目录
  webui_home: string
  // 操作日志路径
  action_log_path: string
  // 开发服务日志路径
  dev_log_path: string | null
  // 操作日志内容
  action_log: string
  // 开发服务日志内容
  dev_log: string
}

export async function fetchAvailableModels(): Promise<AvailableModelsResponse> {
  return request<AvailableModelsResponse>(`api/hermes/available-models`)
}

/**
 * 获取可用模型列表
 * Todo: 合并到 `fetchAvailableModels()`
 * @param profile
 */
export async function getAvailableModelsForProfileApi(profile: string): Promise<AvailableModelsResponse> {
  const params = new URLSearchParams()
  params.set('profile', profile || DEFAULT_PROFILE_NAME)
  return request<AvailableModelsResponse>(`api/hermes/available-models?${params.toString()}`)
}

// 刷新模型缓存
export async function refreshProviderModelCacheApi(): Promise<{ success: boolean }> {
  return request<{ success: boolean }>('api/hermes/provider-models/cache/refresh', {
    method: 'POST'
  })
}

// 获取：版本预览 Tags
export async function getPreviewTagsApi(): Promise<{ tags: PreviewTag[] }> {
  return request<{ tags: PreviewTag[] }>('api/hermes/update/preview/tags')
}

// 获取：版本预览 状态
export async function getPreviewStatusApi(): Promise<PreviewStatus> {
  return request<PreviewStatus>('api/hermes/update/preview')
}

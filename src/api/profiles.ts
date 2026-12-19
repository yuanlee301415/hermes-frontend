/*
* Profile（用户配置） API
* */
import { request, getBaseUrlValue, getApiKey } from './client.ts'
import { Profile, ProfileAvatar } from '@/models/Profile.ts'

// 用户配置运行状态
export interface ProfileRuntimeStatus {
  profile: Profile['name']
  bridge: {
    running: boolean
    profile: string
    mode?: string
    reachable?: boolean
    error?: string
  }
  gateway: {
    profile: string
    running: boolean
    pid?: number
    port?: number
    host?: string
    url?: string
    error?: string
    diagnostics?: {
      health_url?: string
      reason?: string
      health_ok?: boolean
    }
  }
}

// 用户配置详情
export interface HermesProfileDetail {
  name: string
  path: string
  model: string
  provider: string
  skills: number
  hasEnv: boolean
  hasSoulMd: boolean
  avatar?: ProfileAvatar | null
}

export interface ProfileRuntimeStatusesResponse {
  profiles: ProfileRuntimeStatus[]
  refreshing?: boolean
}

export interface CreateProfileResult {
  success: boolean
  /** clone=true 时被清理的独占平台凭据 KEY 名 */
  strippedCredentials?: string[]
  /** clone=true 时被禁用的独占平台名 */
  disabledPlatforms?: string[]
  /** clone=true 时在 config.yaml 中被清理的内嵌凭据字段路径 */
  strippedConfigCredentials?: string[]
}

// 获取用户配置列表
export async function getProfilesApi(): Promise<Profile[]> {
  const res = await request<{profiles: Profile[]}>('api/hermes/profiles', {
    method: 'get'
  })
  return res.profiles
}

// 获取用户配置运行状态
export async function fetchProfileRuntimeStatusesWithMeta(options: { refresh?: boolean } = {}): Promise<ProfileRuntimeStatusesResponse> {
  const query = options.refresh === false ? '?refresh=0' : ''
  return request<ProfileRuntimeStatusesResponse>(`api/hermes/profiles/runtime-statuses${query}`)
}

// 上传用户头像
export async function updateProfileAvatarApi(name: Profile['name'], avatar: ProfileAvatar): Promise<ProfileAvatar> {
  const res = await request<{ avatar: ProfileAvatar }>(`api/hermes/profiles/${encodeURIComponent(name)}/avatar`, {
    method: 'PUT',
    body: JSON.stringify(avatar),
  })
  return res.avatar
}

// 删除用户头像
export async function deleteProfileAvatar(name: Profile['name']): Promise<void> {
  await request(`api/hermes/profiles/${encodeURIComponent(name)}/avatar`, { method: 'DELETE' })
}

// 重启网关
export async function restartProfileGateway(name: Profile['name']): Promise<ProfileRuntimeStatus['gateway']> {
  const res = await request<{ success: boolean; gateway: ProfileRuntimeStatus['gateway'] }>(
    `api/hermes/profiles/${encodeURIComponent(name)}/gateway/restart`,
    { method: 'POST' },
  )
  return res.gateway
}

// 重启配置
export async function restartProfileRuntime(name: Profile['name']): Promise<ProfileRuntimeStatus> {
  const res = await request<{ success: boolean; status: ProfileRuntimeStatus }>(
    `api/hermes/profiles/${encodeURIComponent(name)}/restart`,
    { method: 'POST' },
  )
  return res.status
}

// 切换用户配置
export async function switchHermesProfile(name: Profile['name']): Promise<boolean> {
  try {
    await request('api/hermes/profiles/active', {
      method: 'PUT',
      body: JSON.stringify({ name }),
    })
    return true
  } catch {
    return false
  }
}

// 获取：用户配置详情
export async function getProfileDetailApi(name: Profile['name']): Promise<HermesProfileDetail> {
  const res = await request<{ profile: HermesProfileDetail }>(`api/hermes/profiles/${encodeURIComponent(name)}`)
  return res.profile
}

// 导出：用户配置
export async function exportProfileApi(name: Profile['name']) {
  const baseUrl = getBaseUrlValue()
  const token = getApiKey()
  const headers: Record<string, string> = {}
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${baseUrl}api/hermes/profiles/${encodeURIComponent(name)}/export`, {
    method: 'POST',
    headers,
  })
  if (!res.ok) throw new Error()

  const blob = await res.blob()
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `hermes-profile-${name}.tar.gz`
  a.click()
  URL.revokeObjectURL(url)
}

// 删除：用户配置
export async function deleteProfileApi(name: Profile['name']): Promise<boolean> {
  try {
    await request(`api/hermes/profiles/${encodeURIComponent(name)}`, { method: 'DELETE' })
    return true
  } catch {
    return false
  }
}

// 导入：用户配置
export async function importProfileApi(file: File): Promise<boolean> {
  try {
    const baseUrl = getBaseUrlValue()
    const token = getApiKey()
    const headers: Record<string, string> = {}
    if (token) headers['Authorization'] = `Bearer ${token}`

    const formData = new FormData()
    formData.append('file', file)

    const res = await fetch(`${baseUrl}api/hermes/profiles/import`, {
      method: 'POST',
      headers,
      body: formData,
    })
    return res.ok
  } catch {
    return false
  }
}

// 创建：用户配置
export async function createProfileApi(name: string, clone?: boolean): Promise<CreateProfileResult & { error?: string }> {
  try {
    const res = await request<Promise<CreateProfileResult & { error?: string }>>('api/hermes/profiles', {
      method: 'POST',
      body: JSON.stringify({ name, clone }),
    })
    return {
      success: res.success,
      strippedCredentials: res.strippedCredentials,
      disabledPlatforms: res.disabledPlatforms,
      strippedConfigCredentials: res.strippedConfigCredentials,
      error: res.error,
    }
  } catch (err: any) {
    return { success: false, error: err.message || 'Unknown error' }
  }
}

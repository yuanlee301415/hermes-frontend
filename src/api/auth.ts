/*
* 用户认证 Api
* */
import { request } from './client.ts'
import { ManagedUser } from '@/models/ManagedUser.ts'

// 用户头像
export interface UserAvatar {
  type: 'image' | 'default'
  dataUrl?: string
  seed?: string
}

// 锁定的 IP
export interface LockedIp {
  ip: string
  type: 'password' | 'token' | 'pairing'
  failures: number
  lockedUntil: number
}

export interface ManagedUsersResponse {
  users: ManagedUser[]
  profiles: string[]
}

export async function loginWithPassword(username: string, password: string): Promise<{ token: string }> {
  return request('api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password })
  })
}

// 获取：用户认证信息
export async function getAuthUserApi(): Promise<ManagedUser> {
  const res = await request<{ user: ManagedUser }>('api/auth/me')
  return new ManagedUser(res.user)
}

// 获取：用户头像
export async function getAuthUserAvatarApi(): Promise<UserAvatar | null> {
  const res = await request<{ avatar: string }>('api/auth/avatar')
  if (!res.avatar) return null
  try {
    const parsed = JSON.parse(res.avatar) as UserAvatar
    if (parsed && (parsed.type === 'image' || parsed.type === 'default')) return parsed
    return null
  } catch {
    return null
  }
}

// 获取：锁定的 IP 列表
export async function getLockedIpsApi(): Promise<LockedIp[]> {
  const res = await request<{ locks: LockedIp[] }>('api/auth/locked-ips')
  return res.locks
}

// 更新用户头像
export async function updateUserAvatarApi(avatar: UserAvatar): Promise<{ success: boolean }> {
  const payload = JSON.stringify(avatar)
  return request('api/auth/avatar', {
    method: 'PUT',
    body: JSON.stringify({ avatar: payload })
  })
}

// 恢复默认
export async function resetUserAvatarApi(): Promise<void> {
  await request('api/auth/avatar', {
    method: 'PUT',
    body: JSON.stringify({ avatar: { type: 'default' } })
  })
}

// 修改密码
export async function changePasswordApi(currentPassword: string, newPassword: string): Promise<void> {
  return request('api/auth/change-password', {
    method: 'POST',
    body: JSON.stringify({ currentPassword, newPassword })
  })
}

// 修改用户名
export async function changeUsernameApi(currentPassword: string, newUsername: string): Promise<void> {
  return request('api/auth/change-username', {
    method: 'POST',
    body: JSON.stringify({ currentPassword, newUsername })
  })
}

// 获取：用户列表
export async function getManagedUsersApi(): Promise<ManagedUsersResponse> {
  return request<ManagedUsersResponse>('api/auth/users')
}

// 创建用户
export async function createManagedUserApi(input: {
  username: string
  password: string
  role: ManagedUser['role']
  status: ManagedUser['status']
  profiles: string[]
  defaultProfile?: string | null
}): Promise<ManagedUsersResponse> {
  const res = await request<{ users: ManagedUser[] }>('api/auth/users', {
    method: 'POST',
    body: JSON.stringify(input)
  })
  const current = await getManagedUsersApi()
  return { ...current, users: res.users }
}

// 更新用户
export async function updateManagedUserApi(id: ManagedUser['id'], input: {
  username?: string
  password?: string
  role?: ManagedUser['role']
  status?: ManagedUser['status']
  profiles?: string[]
  defaultProfile?: string | null
}): Promise<ManagedUsersResponse> {
  const res = await request<{ users: ManagedUser[] }>(`api/auth/users/${id}`, {
    method: 'PUT',
    body: JSON.stringify(input)
  })
  const current = await getManagedUsersApi()
  return { ...current, users: res.users }
}

// 删除用户
export async function deleteManagedUserApi(id: ManagedUser['id']): Promise<ManagedUsersResponse> {
  const res = await request<{ users: ManagedUser[] }>(`api/auth/users/${id}`, {
    method: 'DELETE',
  })
  const current = await getManagedUsersApi()
  return { ...current, users: res.users }
}

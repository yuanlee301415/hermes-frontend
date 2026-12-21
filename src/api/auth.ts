/*
* 用户认证 Api
* */
import { request } from './client.ts'
import { AuthUser } from '@/models/AuthUser.ts'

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

export async function loginWithPassword(username: string, password: string): Promise<{ token: string }> {
  return request('api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password })
  })
}

// 获取：用户认证信息
export async function getAuthUserApi(): Promise<AuthUser> {
  const res = await request<{ user: AuthUser }>('api/auth/me')
  return new AuthUser(res.user)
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

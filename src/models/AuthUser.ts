/*
* 当前登录用户 Models
* */

export type AuthUserRole = typeof Role[keyof typeof Role]

// 用户角色
const Role = {
  // 超级管理员
  SuperAdmin: 'super_admin',
  // 管理员
  Admin: 'admin'
} as const

/**
 * 当前登录用户
 */
export class AuthUser {
  id: number
  username: string
  role: AuthUserRole
  created_at: number
  updated_at: number
  last_login_at: number | null
  avatar?: string

  constructor(_: AuthUser) {
    const { id, username, role, created_at, updated_at, last_login_at, avatar } = { ..._ }
    this.id = id
    this.username = username
    this.role = role
    this.created_at = created_at
    this.updated_at = updated_at
    this.last_login_at = last_login_at
    this.avatar = avatar
  }

  static Role = Role
}


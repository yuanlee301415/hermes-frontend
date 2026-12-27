/*
* 用户 Models
* */
export type ManagedUserRole = typeof Role[keyof typeof Role]
export type ManagedUserStatus = typeof Status[keyof typeof Status]

// 角色
const Role = {
  // 超级管理员
  SuperAdmin: 'super_admin',
  // 管理员
  Admin: 'admin'
} as const

// 状态
const Status = {
  // 启用
  Active: 'active',
  // 禁用
  Disabled: 'disabled'
} as const

// 角色-枚举
const StatusEnum = {
  Active: Status.Active,
  Disabled: Status.Disabled,
  [Status.Active]: '启用',
  [Status.Disabled]: '禁用',
  * [Symbol.iterator](): IterableIterator<{ value: ManagedUserStatus, label: string }> {
    yield { value: Status.Active, label: this[Status.Active] }
    yield { value: Status.Disabled, label: this[Status.Disabled] }
  }
} as const

// 状态-枚举
const RoleEnum = {
  SuperAdmin: Role.SuperAdmin,
  Admin: Role.Admin,
  [Role.SuperAdmin]: '超级管理员',
  [Role.Admin]: '管理员',
  * [Symbol.iterator](): IterableIterator<{ value: ManagedUserRole, label: string }> {
    yield { value: Role.SuperAdmin, label: this[Role.SuperAdmin] }
    yield { value: Role.Admin, label: this[Role.Admin] }
  }
} as const

/**
 * 用户
 */
export class ManagedUser {
  id: number
  username: string
  role: ManagedUserRole
  status: ManagedUserStatus
  profiles: string[]
  default_profile: string | null
  created_at: number
  updated_at: number
  last_login_at: number | null
  avatar?: string

  constructor(_: ManagedUser) {
    const { id, username, role, status, profiles, default_profile, created_at, updated_at, last_login_at, avatar } = { ..._ }
    this.id = id
    this.username = username
    this.role = role
    this.status = status
    this.profiles = profiles
    this.default_profile = default_profile
    this.created_at = created_at
    this.updated_at = updated_at
    this.last_login_at = last_login_at
    this.avatar = avatar
  }

  static RoleEnum = RoleEnum
  static StatusEnum = StatusEnum

  static form(list?: ManagedUser[]) {
    if (!list) return []
    return list.map(_ => new this(_))
  }
}

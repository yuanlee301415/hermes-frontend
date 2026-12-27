import { type ManagedUserRole, ManagedUser } from '@/models/ManagedUser.ts'

const DEFAULT_BASE_URL = './'
const API_KEY = 'hermes-api-key'

function getBaseUrl() {
  return DEFAULT_BASE_URL
}

export function getBaseUrlValue(): string {
  return getBaseUrl()
}

export function setApiKey(key: string) {
  localStorage.setItem(API_KEY, key)
}

export function getApiKey(): string {
  return localStorage.getItem(API_KEY) ?? ''
}

export function hasApiKey() {
  return !!getApiKey()
}

// 获取本地存储的用户角色
export function getStoredUserRole(): ManagedUserRole | null {
  const token = getApiKey()
  const payload = token.split('.')[1]
  if (!payload) return null
  try {
    const normalized = payload.replace(/-/g, '+').replace(/_/g, '/')
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=')
    const data = JSON.parse(atob(padded)) as { role?: unknown }
    return data.role === ManagedUser.RoleEnum.SuperAdmin || data.role === ManagedUser.RoleEnum.Admin ? data.role : null
  } catch {
    return null
  }
}

// 是否是：超级管理员
export function isStoredSuperAdmin(): boolean {
  return getStoredUserRole() === ManagedUser.RoleEnum.SuperAdmin
}

export async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const url = `${DEFAULT_BASE_URL}${path}`
  const isFormDataBody = options.body instanceof FormData
  const headers: Record<string, string> = {
    ...(isFormDataBody ? {} : { 'Content-Type': 'application/json' })
  }
  const apiKey = getApiKey()
  if (apiKey) {
    headers['Authorization'] = `Bearer ${apiKey}`
  }
  const res = await fetch(url, { ...options, headers })
  if (!res.ok) {
    console.error(res)
    const text = await res.text().catch(() => '')
    throw new Error(`API Error ${res.status}:${text} (${res.statusText})`)
  }
  return res.json()
}

import { request } from '@/api/client.ts'

export interface MemoryResponse {
  memory: string
  user: string
  soul: string
  memory_mtime: number | null
  user_mtime: number | null
  soul_mtime: number | null
}

// 获取记忆
export async function getMemoryApi(): Promise<MemoryResponse> {
  return request<MemoryResponse>('api/hermes/memory')
}

/**
 * 保存记忆
 * @param section 类型
 * @param content 内容
 */
export async function saveMemoryApi(section: 'memory' | 'user' | 'soul', content: string): Promise<void> {
  await request('api/hermes/memory', {
    method: 'POST',
    body: JSON.stringify({ section, content }),
  })
}

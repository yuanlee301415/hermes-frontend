import { request } from '@/api/client.ts'

export type CopilotTokenSource = 'env' | 'gh-cli' | 'apps-json' | null

export interface CopilotCheckTokenResult {
  has_token: boolean
  source: CopilotTokenSource
  enabled: boolean
}

export async function checkCopilotTokenApi(): Promise<CopilotCheckTokenResult> {
  return request<CopilotCheckTokenResult>('api/hermes/auth/copilot/check-token')
}

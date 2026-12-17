/*
* 设备 API
* */
import { request } from '@/api/client.ts'

export type LanEndpointKind = 'web' | 'desktop' | 'custom'
export type DeviceInboundStatus = 'none' | 'pending' | 'approved' | 'rejected' | 'blocked'
export type DeviceOutboundStatus = 'none' | 'pending' | 'approved' | 'rejected' | 'blocked'

// 设备详情
export interface LanDeviceInfo {
  id: string
  device_id: string
  inbound_status: DeviceInboundStatus
  outbound_status: DeviceOutboundStatus
  device_public_key: string
  online?: boolean
  ip: string
  http_port: number
  endpoint_kind: LanEndpointKind
  url: string
  computer_name: string
  os: {
    type: string
    platform: string
    release: string
    arch: string
  }
  hermes_agent_version: string
  hermes_web_ui_version: string
  response_ms: number
  requested_at: number
  decided_at: number | null
  outbound_requested_at: number
  outbound_decided_at: number | null
  inbound_history_deleted_at: number | null
  last_seen_at: number
  updated_at: number
}

// 设备状态
export interface LanDiscoveryState {
  scanning: boolean
  last_scanned_at: string | null
  devices: LanDeviceInfo[]
  requests: LanDeviceInfo[]
}

// 获取：设备状态
export async function getLanDevicesApi(): Promise<LanDiscoveryState> {
  return request<LanDiscoveryState>('api/devices')
}

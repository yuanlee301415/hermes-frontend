/*
* 设置 Store
* - 频道设置
* - 显示(display)设置
* - 代理(agent)设置
* */

import type { DisplayConfig, AgentConfig, GatewayAutoStartConfig, PlatformConfig, PlatformKey, MemoryConfig, CompressionConfig, ApprovalConfig, SkillsConfig, SessionResetConfig } from '@/api/config.ts'
import { defineStore } from 'pinia'
import { getConfigApi, updateConfigApi, PlatformKeys } from '@/api/config.ts'

type SettingKey = PlatformKey | 'display' | 'agent' | 'gatewayAutoStart' | 'memory' | 'compression' | 'approvals' | 'skills' | 'session_reset'

function parseProfileList(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  const seen = new Set<string>()
  const names: string[] = []
  for (const item of value) {
    const name = String(item || '').trim()
    if (!name || seen.has(name)) continue
    seen.add(name)
    names.push(name)
  }
  return names
}

// 合并：“Gateway 自动启动” 设置
function mergeGatewayAutoStart(current: GatewayAutoStartConfig, values: Record<string, any>): GatewayAutoStartConfig {
  const next: GatewayAutoStartConfig = { ...current }
  if ('enabled' in values) {
    if (typeof values.enabled === 'boolean') next.enabled = values.enabled
    else delete next.enabled
  }
  if ('include' in values) {
    if (Array.isArray(values.include)) next.include = parseProfileList(values.include)
    else delete next.include
  }
  if ('exclude' in values) {
    if (Array.isArray(values.exclude)) next.exclude = parseProfileList(values.exclude)
    else delete next.exclude
  }
  return next
}

export const useSettingsStore = defineStore('SettingsStore', () => {
  const loading = ref(false)
  const saving = ref(false)

  const display = ref<DisplayConfig>({})
  const agent = ref<AgentConfig>({})
  const gatewayAutoStart = ref<GatewayAutoStartConfig>({})
  const memory = ref<MemoryConfig>({})
  const compression = ref<CompressionConfig>({})
  const approvals = ref<ApprovalConfig>({})
  const skills = ref<SkillsConfig>({})
  const sessionReset = ref<SessionResetConfig>({})
  const platforms = ref<PlatformConfig>({})
  const telegram = ref<PlatformConfig>({})
  const discord = ref<PlatformConfig>({})
  const slack = ref<PlatformConfig>({})
  const whatsapp = ref<PlatformConfig>({})
  const matrix = ref<PlatformConfig>({})
  const feishu = ref<PlatformConfig>({})
  const dingtalk = ref<PlatformConfig>({})
  const qqbot = ref<PlatformConfig>({})
  const weixin = ref<PlatformConfig>({})
  const wecom = ref<PlatformConfig>({})

  // 获取配置
  async function fetchSettings() {
    loading.value = true
    try {
      const data = await getConfigApi()
      display.value = data.display ?? {}
      agent.value = data.agent ?? {}
      gatewayAutoStart.value = data.gatewayAutoStart ?? {}
      memory.value = data.memory ?? {}
      compression.value = data.compression ?? {}
      approvals.value = data.approvals ?? {}
      skills.value = data.skills ?? {}
      sessionReset.value = data.session_reset ?? {}
      platforms.value = data.platforms ?? {}
      telegram.value = data.telegram ?? {}
      discord.value = data.discord ?? {}
      slack.value = data.slack ?? {}
      whatsapp.value = data.whatsapp ?? {}
      matrix.value = data.matrix ?? {}
      feishu.value = data.feishu ?? {}
      dingtalk.value = data.dingtalk ?? {}
      qqbot.value = data.qqbot ?? {}
      weixin.value = data.weixin ?? {}
      wecom.value = data.wecom ?? {}
    } catch (e) {
      console.error(e)
    } finally {
      loading.value = false
    }
  }

  // 保存设置
  async function saveSection(section: SettingKey, values: Record<string, unknown>, options?: { restart: boolean }) {
    saving.value = true
    try {
      await updateConfigApi(section, values, options)
      switch (section) {
        case 'display':
          display.value = { ...display.value, ...values }
          break
        case 'agent':
          agent.value = { ...agent.value, ...values }
          break
        case 'gatewayAutoStart':
          gatewayAutoStart.value = mergeGatewayAutoStart(gatewayAutoStart.value, values)
          break
        case 'memory':
          memory.value = { ...memory.value, ...values }
          break
        case 'compression':
          compression.value = { ...compression.value, ...values }
          break
        case 'approvals':
          approvals.value = { ...approvals.value, ...values }
          break
        case 'skills':
          skills.value = { ...skills.value, ...values }
          break
        case 'session_reset':
          sessionReset.value = { ...sessionReset.value, ...values }
          break
        case PlatformKeys.Telegram:
          telegram.value = { ...telegram.value, ...values }
          break
        case PlatformKeys.Discord:
          discord.value = { ...discord.value, ...values }
          break
        case PlatformKeys.Slack:
          slack.value = { ...slack.value, ...values }
          break
        case PlatformKeys.WhatsApp:
          whatsapp.value = { ...whatsapp.value, ...values }
          break
        case PlatformKeys.Matrix:
          matrix.value = { ...matrix.value, ...values }
          break
        case PlatformKeys.WeCom:
          wecom.value = { ...wecom.value, ...values }
          break
        case PlatformKeys.Feishu:
          feishu.value = { ...feishu.value, ...values }
          break
        case PlatformKeys.DingTalk:
          dingtalk.value = { ...dingtalk.value, ...values }
          break
        case PlatformKeys.QQBot:
          qqbot.value = { ...qqbot.value, ...values }
          break
        case PlatformKeys.Weixin:
          weixin.value = { ...weixin.value, ...values }
          break
      }
    } catch (e) {
      console.error(e)
    } finally {
      saving.value = false
    }
  }

  // 乐观更新
  function updateLocal(section: SettingKey, values: Record<string, unknown>) {
    switch (section) {
      case 'display':
        display.value = { ...display.value, ...values }
        break
      case 'agent':
        agent.value = { ...agent.value, ...values }
        break
      case 'gatewayAutoStart':
        gatewayAutoStart.value = mergeGatewayAutoStart(gatewayAutoStart.value, values)
        break
      case 'memory':
        memory.value = { ...memory.value, ...values }
        break
      case 'compression':
        compression.value = { ...compression.value, ...values }
        break
      case 'approvals':
        approvals.value = { ...approvals.value, ...values }
        break
      case 'skills':
        skills.value = { ...skills.value, ...values }
        break
      case 'session_reset':
        sessionReset.value = { ...sessionReset.value, ...values }
        break
      case PlatformKeys.Telegram:
        telegram.value = { ...telegram.value, ...values }
        break
      case PlatformKeys.Discord:
        discord.value = { ...discord.value, ...values }
        break
      case PlatformKeys.Slack:
        slack.value = { ...slack.value, ...values }
        break
      case PlatformKeys.WhatsApp:
        whatsapp.value = { ...whatsapp.value, ...values }
        break
      case PlatformKeys.Matrix:
        matrix.value = { ...matrix.value, ...values }
        break
      case PlatformKeys.WeCom:
        wecom.value = { ...wecom.value, ...values }
        break
      case PlatformKeys.Feishu:
        feishu.value = { ...feishu.value, ...values }
        break
      case PlatformKeys.DingTalk:
        dingtalk.value = { ...dingtalk.value, ...values }
        break
      case PlatformKeys.QQBot:
        qqbot.value = { ...qqbot.value, ...values }
        break
      case PlatformKeys.Weixin:
        weixin.value = { ...weixin.value, ...values }
        break
    }
  }

  return {
    loading,
    saving,
    display,
    agent,
    gatewayAutoStart,
    memory,
    compression,
    approvals,
    skills,
    sessionReset,
    platforms,
    telegram,
    discord,
    slack,
    whatsapp,
    matrix,
    feishu,
    dingtalk,
    qqbot,
    weixin,
    wecom,

    fetchSettings,
    saveSection,
    updateLocal
  }
})

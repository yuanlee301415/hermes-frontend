<!--
设置》Agent
-->
<script setup lang="ts">
import type { AgentConfig } from '@/api/config.ts'
import { useSettingsStore } from '@/store/modules/settings.ts'
import SettingRow from '@/components/hermes/settings/SettingRow.vue'

const settingsStore = useSettingsStore()

const debounceTimers: Record<string, ReturnType<typeof setTimeout>> = {}

// 工具执行策略-选项
const enforcementOptions = [
  { label: '自动', value: 'auto' },
  { label: '始终', value: 'always' },
  { label: '从不', value: 'never' }
]

// 保存：Agent 设置
function debouncedSave(key: keyof AgentConfig, value: unknown, delay = 300) {
  settingsStore.updateLocal('agent', { [key]: value })
  if (debounceTimers[key]) clearTimeout(debounceTimers[key])
  debounceTimers[key] = setTimeout(async () => {
    try {
      await settingsStore.saveSection('agent', { [key]: value })
      window.$message?.success('保存成功')
    } catch (e) {
      console.error(e)
      window.$message?.error('保存失败')
    }
  }, delay)
}
</script>

<template>
  <div class="agent-settings">
    <SettingRow label="最大轮次" hit="单次对话最大交互轮数">
      <n-input-number
        :value="settingsStore.agent.max_turns"
        :min="1"
        :max="200"
        :step="5"
        size="small"
        class="input-sm"
        @update:value="val => val != null && debouncedSave('max_turns', val)"
      />
    </SettingRow>

    <SettingRow label="网关超时" hit="单次请求超时时间（秒）">
      <n-input-number
        :value="settingsStore.agent.gateway_timeout"
        :min="60"
        :max="7200"
        :step="60"
        size="small"
        class="input-sm"
        @update:value="val => val != null && debouncedSave('gateway_timeout', val)"
      />
    </SettingRow>

    <SettingRow label="重启排空超时" hit="重启前排空请求的超时时间（秒）">
      <n-input-number
        :value="settingsStore.agent.restart_drain_timeout"
        :min="10"
        :max="300"
        :step="10"
        size="small"
        class="input-sm"
        @update:value="val => val != null && debouncedSave('restart_drain_timeout', val)"
      />
    </SettingRow>

    <SettingRow label="工具执行策略" hit="控制工具调用的执行模式">
      <n-select
        :value="settingsStore.agent.tool_use_enforcement"
        :options="enforcementOptions"
        size="small"
        class="input-sm"
        @update:value="val => debouncedSave('tool_use_enforcement', val, 0)"
      />
    </SettingRow>
  </div>
</template>


<!--
设置》会话
-->
<script setup lang="ts">
import type { SessionResetConfig } from '@/api/config.ts'
import SettingRow from '@/components/hermes/settings/SettingRow.vue'
import { useSettingsStore } from '@/store/modules/settings.ts'
import { useSessionPrefsStore } from '@/store/modules/session-prefs.ts'

const settingsStore = useSettingsStore()
const sessionPrefsStore = useSessionPrefsStore()

const debounceTimers: Record<string, ReturnType<typeof setTimeout>> = {}
const resetMode = [
  { label: '空闲 + 定时', value: 'both' },
  { label: '仅空闲', value: 'idle' },
  { label: '仅定时', value: 'daily' },
  { label: '永不（仅手动）', value: 'none' }
]

// 保存：上下文压缩 设置
function debouncedSave(key: keyof SessionResetConfig, value: unknown) {
  if (value == null) return
  settingsStore.updateLocal('session_reset', { [key]: value })
  if (debounceTimers[key]) {
    clearTimeout(debounceTimers[key])
  }
  debounceTimers[key] = setTimeout(async () => {
    try {
      await settingsStore.saveSection('session_reset', { [key]: value })
      window.$message?.success('保存成功')
    } catch (e) {
      console.error(e)
      window.$message?.error('保存失败')
    }
  }, 500)
}

// 会话授权
async function toggleRequireAuth(value: boolean) {
  try {
    await settingsStore.saveSection('approvals', { mode: value ? 'manual' : 'off' })
    window.$message?.success('保存成功')
  } catch (e) {
    console.error(e)
    window.$message?.error('保存失败')
  }
}

// 写入审核
async function toggleWriteApproval(section: 'memory' | 'skills', value: boolean) {
  try {
    settingsStore.updateLocal(section, { write_approval: value })
    await settingsStore.saveSection(section, { write_approval: value })
    window.$message?.success('保存成功')
  } catch (e) {
    console.error(e)
    window.$message?.error('保存失败')
  }
}
</script>

<template>
  <div class="session-settings">
    <SettingRow label="会话授权" hit="修改会话操作是否授权">
      <n-switch
        :value="settingsStore.approvals.mode === 'manual'"
        @update:value="val => toggleRequireAuth(val)"
      />
    </SettingRow>

    <SettingRow label="记忆写入审核" hit="Hermes Agent 写入 MEMORY.md / USER.md 前先进入待审核队列。">
      <n-switch :value="settingsStore.memory.write_approval === true" @update:value="val => toggleWriteApproval('memory', val)" />
    </SettingRow>

    <SettingRow label="技能写入审核" hit="Hermes Agent 创建或修改技能前先进入待审核队列。">
      <n-switch :value="settingsStore.skills.write_approval === true" @update:value="val => toggleWriteApproval('skills', val)" />
    </SettingRow>

    <SettingRow label="重置模式" hit="会话重置的触发条件">
      <n-select :value="settingsStore.sessionReset.mode" :options="resetMode" size="small" class="input-md" @update:value="val => debouncedSave('mode', val)" />
    </SettingRow>

    <SettingRow label="空闲超时" hit="无操作后自动重置的等待时间（分钟）">
      <n-input-number
        :value="settingsStore.sessionReset.idle_minutes"
        :min="10"
        :max="10000"
        :step="30"
        size="small"
        class="input-sm"
        @update:value="val => debouncedSave('idle_minutes', val)"
      />
    </SettingRow>

    <SettingRow label="定时重置时间" hit="每天在指定小时重置会话">
      <n-input-number
        :value="settingsStore.sessionReset.at_hour"
        :min="0"
        :max="23"
        :step="1"
        size="small"
        class="input-sm"
        @update:value="val => debouncedSave('at_hour', val)"
      />
    </SettingRow>

    <SettingRow label="实时监看：仅显示人类会话" hit="在实时监看中默认隐藏子代理和会话监看噪音">
      <n-switch :value="sessionPrefsStore.humanOnly" @update:value="val => sessionPrefsStore.setHumanOnly(val)" />
    </SettingRow>
  </div>
</template>

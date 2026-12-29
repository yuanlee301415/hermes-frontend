<!--
设置》记忆
-->
<script setup lang="ts">
import type { MemoryConfig } from '@/api/config.ts'
import SettingRow from '@/components/hermes/settings/SettingRow.vue'
import { useSettingsStore } from '@/store/modules/settings.ts'

const settingsStore = useSettingsStore()
const debounceTimers: Record<string, ReturnType<typeof setTimeout>> = {}

// 保存：记忆 设置
function debouncedSave(key: keyof MemoryConfig, value: unknown) {
  if (value == null) return
  settingsStore.updateLocal('memory', { [key]: value })
  if (debounceTimers[key]) {
    clearTimeout(debounceTimers[key])
  }
  debounceTimers[key] = setTimeout(async () => {
    try {
      await settingsStore.saveSection('memory', { [key]: value })
      window.$message?.success('保存成功')
    } catch (e) {
      console.error(e)
      window.$message?.error('保存失败')
    }
  }, 500)
}
</script>

<template>
  <div class="memory-settings">
    <SettingRow label="启用记忆" hit="允许 AI 记住对话上下文">
      <n-switch :value="settingsStore.memory.memory_enabled" @update:value="val => debouncedSave('memory_enabled', val)" />
    </SettingRow>

    <SettingRow label="用户画像" hit="允许 AI 记住用户偏好信息">
      <n-switch :value="settingsStore.memory.user_profile_enabled" @update:value="val => debouncedSave('user_profile_enabled', val)" />
    </SettingRow>

    <SettingRow label="记忆字符上限" hit="MEMORY.md 最大字符数">
      <n-input-number
        :value="settingsStore.memory.memory_char_limit"
        :min="100"
        :max="10000"
        :step="100"
        size="small"
        class="input-sm"
        @update:value="val => debouncedSave('memory_char_limit', val)"
      />
    </SettingRow>

    <SettingRow label="用户画像字符上限" hit="USER.md 最大字符数">
      <n-input-number
        :value="settingsStore.memory.user_char_limit"
        :min="100"
        :max="10000"
        :step="100"
        size="small"
        class="input-sm"
        @update:value="val => debouncedSave('user_char_limit', val)"
      />
    </SettingRow>
  </div>
</template>

<style scoped lang="less">

</style>

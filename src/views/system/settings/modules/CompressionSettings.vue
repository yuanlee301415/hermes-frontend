<!--
设置》上下文压缩
-->
<script setup lang="ts">
import type { CompressionConfig } from '@/api/config.ts'
import SettingRow from '@/components/hermes/settings/SettingRow.vue'
import { useSettingsStore } from '@/store/modules/settings.ts'

const settingsStore = useSettingsStore()
const debounceTimers: Record<string, ReturnType<typeof setTimeout>> = {}
const defaults = {
  enabled: true,
  threshold: 0.5,
  target_ratio: 0.2,
  protect_last_n: 20,
  protect_first_n: 3
}

// 保存：上下文压缩 设置
function debouncedSave(key: keyof CompressionConfig, value: unknown) {
  if (value == null) return
  settingsStore.updateLocal('compression', { [key]: value })
  if (debounceTimers[key]) {
    clearTimeout(debounceTimers[key])
  }
  debounceTimers[key] = setTimeout(async () => {
    try {
      await settingsStore.saveSection('compression', { [key]: value })
      window.$message?.success('保存成功')
    } catch (e) {
      console.error(e)
      window.$message?.error('保存失败')
    }
  }, 500)
}

</script>

<template>
  <div class="compression-settings">
    <SettingRow label="启用压缩" hit="长对话接近模型上下文上限前自动压缩历史">
      <n-switch :value="settingsStore.compression.enabled ?? defaults.enabled" @update:value="val => debouncedSave('enabled', val)" />
    </SettingRow>

    <SettingRow label="压缩阈值" hit="预计 token 超过上下文比例时开始压缩">
      <n-input-number
        :value="settingsStore.compression.threshold ?? defaults.threshold"
        :min="0.1"
        :max="0.95"
        :step="0.05"
        size="small"
        class="input-sm"
        @update:value="val => debouncedSave('threshold', val)"
      />
    </SettingRow>

    <SettingRow label="目标比例" hit="压缩后历史保留到上下文的目标比例">
      <n-input-number
        :value="settingsStore.compression.target_ratio ?? defaults.target_ratio"
        :min="0.05"
        :max="0.95"
        :step="0.05"
        size="small"
        class="input-sm"
        @update:value="val => debouncedSave('target_ratio', val)"
      />
    </SettingRow>

    <SettingRow label="保护最近消息" hit="最近多少条消息不参与压缩">
      <n-input-number
        :value="settingsStore.compression.protect_last_n ?? defaults.protect_last_n"
        :min="0"
        :max="200"
        :step="1"
        size="small"
        class="input-sm"
        @update:value="val => debouncedSave('protect_last_n', val)"
      />
    </SettingRow>

    <SettingRow label="保护开头消息" hit="最早多少条消息不参与压缩">
      <n-input-number
        :value="settingsStore.compression.protect_first_n ?? defaults.protect_first_n"
        :min="0"
        :max="50"
        :step="1"
        size="small"
        class="input-sm"
        @update:value="val => debouncedSave('protect_first_n', val)"
      />
    </SettingRow>

  </div>
</template>

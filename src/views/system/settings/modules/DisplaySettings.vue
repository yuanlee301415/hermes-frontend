<!--
设置》显示（@2026-12-27）
-->
<script setup lang="ts">
import SettingRow from '@/components/hermes/settings/SettingRow.vue'
import { useSettingsStore } from '@/store/modules/settings.ts'

const settingsStore = useSettingsStore()

const themeOptions = [
  { label: '深色', value: 'dark'},
  { label: '浅色', value: 'light'},
  { label: '跟随系统', value: 'system'}
]

// 保存设置
async function save(values: Record<string, any>) {
  try {
    await settingsStore.saveSection('display', values)
    window.$message?.success('已保存')
  } catch (e) {
    console.error(e)
    window.$message?.error('保存失败')
  }
}
</script>

<template>
  <div class="display-settings">
    <SettingRow label="主题" hit="选择浅色、暗色或跟随系统">
      <n-select :value="themeOptions[0].value" :options="themeOptions" class="input-sm"/>
    </SettingRow>

    <SettingRow label="流式响应" hit="实时显示 AI 回复">
      <n-switch :value="settingsStore.display.streaming" @update:value="val => save({ streaming: val})"/>
    </SettingRow>

    <SettingRow label="紧凑模式" hit="减少消息间距">
      <n-switch :value="settingsStore.display.compact" @update:value="val => save({ compact: val})"/>
    </SettingRow>

    <SettingRow label="显示推理过程" hit="展示模型思考过程">
      <n-switch :value="settingsStore.display.show_reasoning" @update:value="val => save({ show_reasoning: val})"/>
    </SettingRow>

    <SettingRow label="显示费用" hit="在回复中显示 token 使用量">
      <n-switch :value="settingsStore.display.show_cost" @update:value="val => save({ show_cost: val})"/>
    </SettingRow>

    <SettingRow label="内联差异" hit="代码变更以内联方式显示">
      <n-switch :value="settingsStore.display.inline_diffs" @update:value="val => save({ inline_diffs: val})"/>
    </SettingRow>

    <SettingRow label="完成提示音" hit="AI 回复完成时播放提示音">
      <n-switch :value="settingsStore.display.bell_on_complete" @update:value="val => save({ bell_on_complete: val})"/>
    </SettingRow>

    <SettingRow label="完成弹窗通知" hit="AI 回复完成时显示系统通知 macOS 需要在系统设置里允许浏览器通知">
      <n-switch :value="settingsStore.display.notify_on_complete" @update:value="val => save({ notify_on_complete: val})"/>
    </SettingRow>
  </div>
</template>


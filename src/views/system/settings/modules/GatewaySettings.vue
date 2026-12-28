<!--
设置》代理
-->
<script setup lang="ts">
import { useSettingsStore } from '@/store/modules/settings.ts'
import { useProfilesStore } from '@/store/modules/profiles.ts'
import SettingRow from '@/components/hermes/settings/SettingRow.vue'

const settingsStore = useSettingsStore()
const profilesStore = useProfilesStore()

// Gateway 自动启动-选项
const modeOptions = [
  { label: '所有发现到的 profiles', value: 'all' },
  { label: '仅白名单 profiles', value: 'include' }
]

// 包含的 Profiles
const includeProfiles = computed(() => settingsStore.gatewayAutoStart.include || [])

// 排除的 Profiles
const excludeProfiles = computed(() => settingsStore.gatewayAutoStart.exclude || [])

// Profiles 选项
const profileOptions = computed(() => profilesStore.profiles.map(profile => ({
    label: profile.name,
    value: profile.name
  })
))

// 是否：Gateway 自动启动
const enabled = computed(() => settingsStore.gatewayAutoStart.enabled !== false)

const mode = computed(() => Array.isArray(settingsStore.gatewayAutoStart.include) ? 'include' : 'all')

function normalizeProfileList(raw: string[]): string[] {
  const seen = new Set<string>()
  const names: string[] = []
  for (const part of raw) {
    const name = String(part || '').trim()
    if (!name || seen.has(name)) continue
    seen.add(name)
    names.push(name)
  }
  return names
}

// 保存
async function save(values: Record<string, unknown>) {
  try {
    void settingsStore.updateLocal('gatewayAutoStart', values)
    await settingsStore.saveSection('gatewayAutoStart', values, { restart: false })
    window.$message?.success('保存成功')
  } catch {
    window.$message?.error('保存失败')
  }
}

// 保存：Gateway 自动启动
function saveMode(value: string) {
  void save(value === 'include' ? { include: settingsStore.gatewayAutoStart.include || [], exclude: null } : { include: null })
}

// 保存：包含的 Profiles
function saveInclude(value: string[]) {
  void save({ include: normalizeProfileList(value), exclude: null })
}

// 保存：排除的 Profiles
function saveExclude(value: string[]) {
  const exclude = normalizeProfileList(value)
  void save({ exclude: exclude.length > 0 ? exclude : null })
}
</script>

<template>
  <div class="gateway-settings">
    <n-h6 style="margin: 10px 0;">Gateway 自动启动</n-h6>
    <n-text>控制 Web UI 启动时自动拉起哪些本地 Hermes profile gateway。该项写入 Web UI 配置，不写入 profile config.yaml。</n-text>

    <SettingRow label="自动启动 gateway" hit="关闭后，启动期不会自动拉起任何 profile gateway。">
      <n-switch :value="enabled" @update:value="val => save({ enabled: val })" />
    </SettingRow>

    <SettingRow label="Profile 策略" hit="启动所有发现到的 profiles，或只启动白名单内的 profiles。">
      <n-select
        :value="mode"
        :options="modeOptions"
        size="small"
        class="input-md"
        @update:value="saveMode"
      />
    </SettingRow>

    <SettingRow v-if="mode === 'include'" label="白名单 profiles" hit="逗号分隔 profile 名。白名单模式下留空表示不自动启动任何 profile。">
      <n-select
        multiple
        filterable
        :value="includeProfiles"
        :options="profileOptions"
        size="small"
        class="input-md"
        placeholder="default, reviewer"
        @update:value="saveInclude"
      />
    </SettingRow>

    <SettingRow v-else-if="mode=== 'all'" label="排除 profiles" hit="逗号分隔 profile 名；会在白名单/全量策略之后再排除。">
      <n-select
        multiple
        filterable
        :value="excludeProfiles"
        :options="profileOptions"
        size="small"
        class="input-lg"
        placeholder="default, reviewer"
        @update:value="saveExclude"
      />
    </SettingRow>

  </div>
</template>

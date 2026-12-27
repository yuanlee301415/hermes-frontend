<!--
设置
- 当前用户
-->
<script lang="ts">
import { isStoredSuperAdmin } from '@/api/client.ts'

type TabName = typeof TAB_NAMES[keyof typeof TAB_NAMES]

const TAB_NAMES = {
  Account: 'account',
  Users: 'users',
  Display: 'display',
  Agent: 'agent',
  Memory: 'memory',
  Compression: 'compression',
  Session: 'session',
  Privacy: 'privacy',
  Model: 'model',
  Voice: 'voice'
} as const
</script>

<script setup lang="ts">
import { useRouter, useRoute } from 'vue-router'
import { useSettingsStore } from '@/store/modules/settings.ts'
import { useProfilesStore } from '@/store/modules/profiles.ts'

defineOptions({ name: 'SettingsView' })

const AccountSettings = defineAsyncComponent(() => import('./modules/AccountSettings.vue'))
const UserManagementSettings = defineAsyncComponent(() => import('./modules/UserManagementSettings.vue'))
const DisplaySettings = defineAsyncComponent(() => import('./modules/DisplaySettings.vue'))
const AgentSettings = defineAsyncComponent(() => import('./modules/AgentSettings.vue'))
const GatewaySettings = defineAsyncComponent(() => import('./modules/GatewaySettings.vue'))
const MemorySettings = defineAsyncComponent(() => import('./modules/MemorySettings.vue'))
const CompressionSettings = defineAsyncComponent(() => import('./modules/CompressionSettings.vue'))
const SessionSettings = defineAsyncComponent(() => import('./modules/SessionSettings.vue'))
const PrivacySettings = defineAsyncComponent(() => import('./modules/PrivacySettings.vue'))
const ModelSettings = defineAsyncComponent(() => import('./modules/ModelSettings.vue'))
const VoiceSettings = defineAsyncComponent(() => import('./modules/VoiceSettings.vue'))

const router = useRouter()
const route = useRoute()
const settingsStore = useSettingsStore()
const profilesStore = useProfilesStore()
const canManageUsers = isStoredSuperAdmin()
const activeTab = ref<string>(TAB_NAMES.Account)

// 有效 Tab names
const validTabs = computed(() => {
  const tabNames = Object.values(TAB_NAMES)
  return canManageUsers ? tabNames : tabNames.filter(name => name !== TAB_NAMES.Users)
})

watch(() => route.query.tab, (tab) => {
  activeTab.value = normalizeTab(tab)
}, {
  immediate: true
})

loadSettingsForProfile()

// 加载用户配置
async function loadSettingsForProfile() {
  if (!profilesStore.activeProfileName || !profilesStore.profiles.length) {
    await profilesStore.fetchProfiles()
  }
  await settingsStore.fetchSettings()
}

function normalizeTab(value: unknown): string {
  const tab = typeof value === 'string' ? value : ''
  return validTabs.value.includes(tab as TabName) ? tab : TAB_NAMES.Account
}

function handleUpdateTab(tab: TabName) {
  activeTab.value = normalizeTab(tab)
  router.replace({
    query: {
      ...route.query,
      tab: activeTab.value === TAB_NAMES.Account ? undefined : activeTab.value
    }
  })
}
</script>

<template>
  <div class="settings-view h-full">
    <n-page-header class="page-header">
      <template #title>设置</template>
    </n-page-header>

    <div class="settings-main">
      <n-spin :show="settingsStore.loading || settingsStore.saving" description="加载中...">

        <n-tabs v-model:value="activeTab" type="line" animated @update:value="handleUpdateTab">
          <n-tab-pane :name="TAB_NAMES.Account" tab="当前用户">
            <AccountSettings />
          </n-tab-pane>

          <n-tab-pane :name="TAB_NAMES.Users" tab="账户管理">
            <UserManagementSettings />
          </n-tab-pane>

          <n-tab-pane :name="TAB_NAMES.Display" tab="显示">
            <DisplaySettings />
          </n-tab-pane>

          <n-tab-pane :name="TAB_NAMES.Agent" tab="代理">
            <AgentSettings />
            <GatewaySettings />
          </n-tab-pane>

          <n-tab-pane :name="TAB_NAMES.Memory" tab="记忆">
            <MemorySettings />
          </n-tab-pane>

          <n-tab-pane :name="TAB_NAMES.Compression" tab="上下文压缩">
            <CompressionSettings />
          </n-tab-pane>

          <n-tab-pane :name="TAB_NAMES.Session" tab="会话">
            <SessionSettings />
          </n-tab-pane>

          <n-tab-pane :name="TAB_NAMES.Privacy" tab="隐私">
            <PrivacySettings />
          </n-tab-pane>

          <n-tab-pane :name="TAB_NAMES.Model" tab="模型">
            <ModelSettings />
          </n-tab-pane>

          <n-tab-pane :name="TAB_NAMES.Voice" tab="语音">
            <VoiceSettings />
          </n-tab-pane>

        </n-tabs>

      </n-spin>
    </div>
  </div>
</template>

<style scoped lang="less">
.settings-view {
  display: flex;
  flex-flow: column;

  .settings-main {
    flex: 1;
    padding: 20px;
    display: flex;
    flex-flow: column;
  }
}
</style>

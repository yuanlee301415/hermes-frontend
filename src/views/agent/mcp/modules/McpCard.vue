<!--
MCP 服务器 卡片
- 服务器名称
- 传输协议
- 启用|连接状态
- 工具列表
- 触发：编辑
- 管理工具
- 测试
- 重载
-->
<script setup lang="ts">
import { type McpServerInfo, ToolDetail } from '@/models/McpServer.ts'

const props = defineProps<{
  // MCP 服务器
  server: McpServerInfo
  // 服务器 -> 工具列表映射
  toolsByServer: Record<McpServerInfo['name'], ToolDetail[]>
  // 重载中
  reloading: boolean
  // 测试中
  testing: boolean
  // 切换中
  toggling: boolean
}>()

const emit = defineEmits<{
  // 重载 MCP 服务器
  (e: 'reload', serverName: McpServerInfo['name']): void
  // 编辑 MCP 服务器
  (e: 'edit', server: McpServerInfo): void
  // 管理工具
  (e: 'manage-tools', server: McpServerInfo): void
  // 测试工具
  (e: 'test-tool', server: McpServerInfo): void
  // 启用/禁用
  (e: 'toggle-enabled', server: McpServerInfo): void
}>()

// 状态 Label
const statusLabel = computed(() => {
  if (props.server.raw_config.enabled === false) return '已禁用'
  return props.server.connected ? '已连接' : '未连接'
})

// 状态 -> NTag `type` 映射
const statusTagType = computed(() => {
  if (props.server.raw_config.enabled === false) return 'default'
  return props.server.connected ? 'success' : 'error'
})

// 全部工具列表
const tools = computed(() => props.toolsByServer[props.server.name] ?? [])

</script>

<template>
  <n-card
    class="mcp-card"
    style="--n-title-font-size: 15px; --n-padding-top: 16px; --n-padding-right: 16px; --n-padding-bottom: 12px; --n-padding-left: 16px;"
    hoverable
  >
    <!--名称、状态-->
    <template #header>
      <n-ellipsis :line-clamp="1">{{ server.name }}</n-ellipsis>
    </template>
    <template #header-extra>
      <n-tag :bordered="false" size="small" round>{{ server.transport }}</n-tag>
      <n-tag :type="statusTagType" :bordered="false" size="small" round style="margin-left: 10px;">{{ statusLabel }}</n-tag>
    </template>
    <!--名称、状态 End-->

    <n-flex :wrap="false" justify="space-between">
      <n-text :depth="3">工具列表</n-text>
      <n-text>{{ server.tools_registered }}/{{ server.tools }}个工具</n-text>
    </n-flex>

    <!--工具列表-->
    <n-flex class="mcp-tools" :size="6">
      <n-empty v-if="!tools.length" :show-icon="false" style="flex-direction: row; justify-content: center; width: 100%; height: 100%;">0个工具</n-empty>
      <n-tag v-else v-for="tool of tools" :key="tool.name" :title="tool.description" round :bordered="false">{{ tool.name }}</n-tag>
    </n-flex>
    <!--工具列表 End-->

    <!--操作按钮&开关-->
    <n-flex class="mcp-footer" :wrap="false" justify="space-between" align="center">
      <n-flex :wrap="false" class="mcp-actions">
        <n-button quaternary size="small" @click="emit('edit', server)">编辑</n-button>
        <n-button quaternary size="small" :disabled="!server.connected" @click="emit('manage-tools', server)">管理工具</n-button>
        <n-button quaternary size="small" :disabled="!server.connected || testing" @click="emit('test-tool', server)">测试</n-button>
        <n-button quaternary size="small" :disabled="reloading" @click="emit('reload', server.name)">重载</n-button>
        <n-popconfirm>
          <template #trigger>
            <n-button quaternary size="small" type="error">移除</n-button>
          </template>
          确认删除服务器 {{ server.name }}？
        </n-popconfirm>
      </n-flex>
      <n-switch :value="server.raw_config.enabled" :loading="toggling" size="small" @update:value="emit('toggle-enabled', server)" />
    </n-flex>
    <!--操作按钮&开关 End-->

  </n-card>
</template>

<style scoped lang="less">
.mcp-card {
  .mcp-tools {
    height: 88px;
    overflow-y: auto;
    margin: 5px 0 15px;
  }
}
</style>

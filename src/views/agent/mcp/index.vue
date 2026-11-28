<!--
MCP
- 获取列表&自动重试
- 统计
- 过滤
- 全部重载
- 卡片列表
- 添加/编辑服务器
- 管理工具
- 测试
- 重载
-->
<script lang="ts">
import { getMcpServersApi, mcpReloadApi, mcpServerTestApi, mcpServerUpdateApi } from '@/api/mcp.ts'
import { McpServerInfo, McpServerConfig, ToolDetail } from '@/models/McpServer.ts'
import { type FormAction, FORM_ACTION } from '@/constants/form-action.ts'
import type { ServerFormExpose } from './modules/ServerForm.vue'

// 最大重试次数
const MAX_AUTO_RETRIES = 5
// 基础重试间隔（毫秒）
const BASE_RETRY_DELAY = 2000 // 2s base
</script>

<script setup lang="ts">
import { Refresh } from '@vicons/ionicons5'
import McpCard from './modules/McpCard.vue'
import ServerForm from './modules/ServerForm.vue'
import ManageTools from './modules/ManageTools.vue'

// 加载中
const loading = ref(false)

// 服务器列表
const servers = shallowRef<McpServerInfo[]>([])

// 搜索关键词
const searchQuery = ref('')

// 服务器名称->工具列表映射
const toolsByServer = shallowRef<Record<McpServerInfo['name'], ToolDetail[]>>({})

// 重载中
const reloading = reactive<Set<McpServerInfo['name']>>(new Set())

// 测试中
const testing = reactive<Set<McpServerInfo['name']>>(new Set())

// 启用/禁用中
const toggling = reactive<Set<McpServerInfo['name']>>(new Set())

// 添加/编辑 MCP 弹窗
const serverModal = reactive<{
  // 是否显示
  visible: boolean
  // 动作
  action: FormAction,
  // MCP 服务器
  server: McpServerInfo | null
  // 配置数据
  config: McpServerConfig | null
  // 弹窗标题
  readonly title: string
}>({
  visible: false,
  action: FORM_ACTION.Add,
  server: null,
  config: null,
  get title() {
    return (this.action === FORM_ACTION.Add ? '添加' : '编辑') + ' MCP 服务器'
  }
})

const serverFormRef = useTemplateRef<ServerFormExpose>('serverFormRef')

// 管理工具 弹窗
const manageToolsModal = reactive<{
  // 是否显示
  visible: boolean
  // MCP 服务器
  server: McpServerInfo | null
}>({
  visible: false,
  server: null
})

// 服务器列表过滤
const filteredServers = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  if (!query) return servers.value
  return servers.value.filter(_ => _.name.toLowerCase().includes(query) || _.transport.includes(query) || _.tool_names.some(name => name.toLowerCase().includes(query)))
})

// 统计
const summary = computed(() => {
  let summary = {
    // 已连接
    connected: 0,
    // 工具总数
    totalTools: 0,
    // 总数
    total: 0,
    // 未连接
    disconnected: 0
  }
  summary = servers.value.reduce((acc, curr) => {
    if (curr.connected) {
      acc.connected++
    }
    acc.totalTools += curr.tools_registered
    return acc
  }, summary)
  summary.total = servers.value.length
  summary.disconnected = summary.total - summary.connected
  return summary
})

// 重试次数
let autoRetryCount = 0

// 重载定时器
let reloadTimer: ReturnType<typeof setTimeout> | null = null

getServers()

// 重试-获取服务器列表
function scheduleReload(delay = 3000) {
  if (reloadTimer) clearTimeout(reloadTimer)
  reloadTimer = setTimeout(() => {
    reloadTimer = null
    getServers()
  }, delay)
}

// 获取服务器列表
async function getServers() {
  loading.value = true
  try {
    const nextToolsByServer: typeof toolsByServer.value = {}
    const res = await getMcpServersApi()

    servers.value = McpServerInfo.from(res.servers)
    console.log('servers:', servers.value)

    for (const server of servers.value) {
      nextToolsByServer[server.name] = server.tool_details?.map(tool => ({
        name: tool.name,
        description: tool.description
      })) ?? []
    }

    toolsByServer.value = nextToolsByServer

    const hasPending = servers.value.some(_ => _.raw_config.enabled !== false && !_.connected)
    if (hasPending && autoRetryCount < MAX_AUTO_RETRIES) {
      const delay = BASE_RETRY_DELAY * Math.pow(2, autoRetryCount)
      autoRetryCount++
      scheduleReload(delay)
    } else {
      autoRetryCount = 0
    }
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

// 刷新-服务器列表
function handleRefresh() {
  autoRetryCount = 0
  getServers()
}

/**
 * 重载 MCP
 * @param serverName 服务器名称
 */
async function handleReload(serverName?: McpServerInfo['name']) {
  const serverNames = serverName ? [serverName] : filteredServers.value.map(_ => _.name)
  for (const name of serverNames) {
    reloading.add(name)
  }
  try {
    const res = await mcpReloadApi(serverName)
    if (res.ok) {
      if (serverName) {
        const { [serverName]: _, ...rest } = toolsByServer.value
        toolsByServer.value = rest
      } else {
        toolsByServer.value = {}
      }
      window.$message?.success(serverName ? `已重载 ${serverName}` : '所有 MCP 服务器已重载')
      scheduleReload()
    } else {
      window.$message?.error(res.error || '重载失败')
    }
  } catch (e) {
    console.error(e)
    window.$message?.error((e as Error).message || '重载失败')
  } finally {
    reloading.clear()
  }
}

// 打开“添加服务器”弹窗
function handleOpenAddModal() {
  serverModal.action = FORM_ACTION.Add
  serverModal.server = null
  serverModal.config = null
  serverModal.visible = true
}

/**
 * 打开“编辑服务器”弹窗
 * @param server 服务器
 */
function onEditServer(server: McpServerInfo) {
  serverModal.action = FORM_ACTION.Edit
  serverModal.server = server
  serverModal.config = { [server.name]: server.raw_config }
  serverModal.visible = true
}

// 提交“新增/编辑” 服务器
function handleConfirmServer() {
  const data = serverFormRef.value?.submit()
  console.log('handleConfirmServer>data:', data)
  if (!data) {
    return false
  }
}

/**
 * 打开“管理工具”弹窗
 * @param server 服务器
 */
function onManageTools(server: McpServerInfo) {
  manageToolsModal.server = server
  manageToolsModal.visible = true
}

/**
 * 测试工具
 * @param server 服务器
 */
async function onTestTool(server: McpServerInfo) {
  testing.add(server.name)
  try {
    const res = await mcpServerTestApi(server.name)
    if (res.ok && res.tools?.length) {
      window.$message?.success(`测试成功 — ${res.tools.length} 个工具可用`)
    } else {
      window.$message?.warning('测试未返回工具')
    }
  } catch (e) {
    console.error(e)
    window.$message?.error('测试失败')
  } finally {
    testing.delete(server.name)
  }
}

/**
 * 启用/禁用 服务器
 * @param server 服务器
 */
async function onToggleEnabled(server: McpServerInfo) {
  toggling.add(server.name)
  try {
    const enabled = !server.raw_config.enabled
    const config = { ...server.raw_config, enabled }
    const res = await mcpServerUpdateApi(server.name, config)
    if (!res.ok) {
      window.$message?.error(res.error || '更新失败')
      return
    }
    const { [server.name]: _, ...rest } = toolsByServer.value
    toolsByServer.value = rest
    await mcpReloadApi(server.name)
    scheduleReload()
    window.$message?.success(enabled ? `已启用 ${server.name}` : `已禁用 ${server.name}`)
  } catch (e) {
    console.error(e)
  } finally {
    toggling.delete(server.name)
  }
}
</script>

<template>
  <div class="mcp-view h-full">
    <n-page-header class="page-header">
      <template #title>MCP 服务器</template>
      <template #extra>
        <n-button tertiary size="small" :loading="loading" @click="handleRefresh">
          <template #icon>
            <n-icon>
              <Refresh />
            </n-icon>
          </template>
          刷新
        </n-button>
      </template>
    </n-page-header>

    <div class="mcp-split">
      <div class="mcp-spin" v-if="loading && !servers.length">
        <n-spin />
      </div>

      <n-empty v-if="!servers.length"/>

      <template v-else>
        <div class="mcp-top">
          <!--统计-->
          <div class="mcp-summary">
            <n-card title="总数" style="--n-title-font-size: 12px;--n-title-font-weight: 300;--n-padding-top: 10px; --n-padding-right: 10px; --n-padding-bottom: 10px; --n-padding-left: 10px;">
              <n-h2 style="margin: 0;">
                <n-text>{{ summary.total }}</n-text>
              </n-h2>
            </n-card>
            <n-card title="已连接" style="--n-title-font-size: 12px;--n-title-font-weight: 300;--n-padding-top: 10px; --n-padding-right: 10px; --n-padding-bottom: 10px; --n-padding-left: 10px;">
              <n-h2 style="margin: 0;">
                <n-text type="success">{{ summary.connected }}</n-text>
              </n-h2>
            </n-card>
            <n-card title="未连接" style="--n-title-font-size: 12px;--n-title-font-weight: 300;--n-padding-top: 10px; --n-padding-right: 10px; --n-padding-bottom: 10px; --n-padding-left: 10px;">
              <n-h2 style="margin: 0;">
                <n-text type="warning">{{ summary.disconnected }}</n-text>
              </n-h2>
            </n-card>
            <n-card title="工具" style="--n-title-font-size: 12px;--n-title-font-weight: 300;--n-padding-top: 10px; --n-padding-right: 10px; --n-padding-bottom: 10px; --n-padding-left: 10px;">
              <n-h2 style="margin: 0;">
                <n-text>{{ summary.totalTools }}</n-text>
              </n-h2>
            </n-card>
          </div>
          <!--统计 End-->


          <!--搜索、全部重载、添加服务器-->
          <n-flex align="center" :size="10">
            <n-input v-model:value="searchQuery" placeholder="搜索服务器" size="small" clearable style="max-width: 360px;" />
            <n-button size="small" type="primary" :disabled="!!reloading.size" @click="handleReload()">全部重载</n-button>
            <n-button size="small" type="primary" @click="handleOpenAddModal()">+ 添加服务器</n-button>
          </n-flex>
          <!--搜索、全部重载、添加服务器 End-->
        </div>

        <div class="map-main">
          <div class="mcp-servers">
            <!--服务器卡片列表-->
            <McpCard
              v-for="server of filteredServers"
              :key="server.name"
              :server="server"
              :tools-by-server="toolsByServer"
              :reloading="reloading.has(server.name)"
              :testing="testing.has(server.name)"
              :toggling="toggling.has(server.name)"
              @reload="handleReload"
              @edit="onEditServer"
              @manage-tools="onManageTools"
              @test-tool="onTestTool"
              @toggle-enabled="onToggleEnabled"
            />
            <!--服务器卡片列表 End-->
          </div>
        </div>
      </template>

    </div>

    <!--新增/编辑 服务器-->
    <n-modal
      v-model:show="serverModal.visible"
      :title="serverModal.title"
      preset="dialog"
      style="width: min(600px, 50vw)"
      negative-text="取消"
      positive-text="确定"
      @positive-click="handleConfirmServer"
    >
      <ServerForm ref="serverFormRef" :config="serverModal.config" :action="serverModal.action" />
    </n-modal>
    <!--新增/编辑 服务器 End-->

    <!--管理工具-->
    <n-modal
      v-model:show="manageToolsModal.visible"
      title="管理工具"
      preset="dialog"
      style="width: min(600px, 50vw)"
      negative-text="取消"
      positive-text="确定"
      @positive-click="handleConfirmServer"
    >
      <ManageTools v-if="manageToolsModal.server" ref="manageToolsRef" :server="manageToolsModal.server" />
    </n-modal>
    <!--管理工具 End-->

  </div>
</template>

<style scoped lang="less">
.mcp-view {
  display: flex;
  flex-direction: column;

  .mcp-split {
    flex: 1;
    min-height: 0;
    overflow: hidden;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 15px;
    position: relative;

    .mcp-spin {
      position: absolute;
      inset: 0;
      display: grid;
      place-content: center;
    }

    .mcp-top {
      display: flex;
      flex-direction: column;
      gap: 15px;

      .mcp-summary {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
        gap: 12px;
      }
    }

    .map-main {
      flex: 1;
      overflow-y: auto;

      .mcp-servers {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(100%, 420px), 1fr));
        gap: 14px;
      }

    }
  }
}
</style>

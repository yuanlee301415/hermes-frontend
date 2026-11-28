
<!--
管理工具
- 服务器名称
- 获取工具列表
- 工具名称
- 全选/取消全部选择
- 工具列表
  - 复选框+工具名称
-->
<script lang="ts">
import type { McpServerInfo } from '@/models/McpServer.ts'
import { getMcpToolsApi } from '@/api/mcp.ts'

type Mode = typeof MODE[keyof typeof MODE]

const MODE = {
  All: '',
  Include: 'include',
  Exclude: 'exclude'
} as const
</script>

<script setup lang="ts">
const props = defineProps<{
  server: McpServerInfo
}>()

// 工具模式
const mode = ref<Mode>(MODE.All)

// 选择的工具名称列表
const selectedTools = ref<Set<string>>(new Set())

// 全部工具名称列表
const allTools = ref<string[]>([])

// 获取工具列表中
const fetching = ref(false)

// 模拟工具模式设置：选择的工具名称列表、全部工具名称列表
watch(() => props.server, (server) => {
  const tools = server.raw_config.tools
  if (!tools || (!tools.include && !tools.exclude)) {
    mode.value = MODE.All
    selectedTools.value = new Set([...server.tool_names])
  } else if (tools.include) {
    mode.value = MODE.Include
    selectedTools.value = new Set([...(tools.include ?? [])])
  } else {
    mode.value = MODE.Exclude
    selectedTools.value = new Set([...(tools.exclude ?? [])])
  }
  allTools.value = [...server.tool_names]
}, {
  immediate: true
})

/**
 * 切换工具模式
 * - 设置：选择的工具名称列表
 * @param mode 工具模式
 */
function handleChangeMode(mode: Mode) {
  const tools = props.server.raw_config.tools
  if (mode === MODE.All) {
    selectedTools.value = new Set([...allTools.value])
  } else if (mode === MODE.Include && tools?.include) {
    selectedTools.value = new Set([...(tools.include ?? [])])
  } else if (mode === MODE.Exclude && tools?.exclude) {
    selectedTools.value = new Set([...(tools.exclude ?? [])])
  } else {
    selectedTools.value = new Set()
  }
}

/**
 * 切换工具选择
 * - 更新：选择的工具名称列表
 * @param tool 工具
 * @param checked 选择状态
 */
function handleCheckTool(tool: string, checked: boolean) {
  if (checked) {
    selectedTools.value.add(tool)
  } else {
    selectedTools.value.delete(tool)
  }
}

// 全选
function handleSelectAll() {
  selectedTools.value = new Set([...allTools.value])
}

// 清除全部选择
function handleClearAll() {
  selectedTools.value.clear()
}

// 获取工具列表
async function getTools() {
  fetching.value = true
  try {
    const res = await getMcpToolsApi(props.server.name, true)
    if (!res.ok || !res.results?.length) return
    const server = res.results.find(_ => _.server === props.server.name)
    if (!server) return
    const tools = server.tools?.map(_ => _.name)
    if (!tools) return
    allTools.value = tools
    if (mode.value === MODE.All) {
      selectedTools.value = new Set(tools)
    }
  } catch (e) {
    console.error(e)
  } finally {
    fetching.value = false
  }
}
</script>

<template>
  <n-flex class="manage-tools" :wrap="false" vertical :size="15">

    <n-flex class="tools-header" justify="space-between">
      <n-text>{{ server.name }}</n-text>
      <n-button size="small" :loading="fetching" @click="getTools">获取工具列表</n-button>
    </n-flex>

    <div class="tools-selector">
      <!--工具模式-->
      <n-form-item label="模式：" label-placement="left" size="small" :show-feedback="false">
        <n-radio-group v-model:value="mode" @update:value="handleChangeMode">
          <n-radio-button :value="MODE.All">全部</n-radio-button>
          <n-radio-button :value="MODE.Include">包含</n-radio-button>
          <n-radio-button :value="MODE.Exclude">排除</n-radio-button>
        </n-radio-group>
      </n-form-item>
      <!--工具模式 End-->
    </div>

    <n-empty v-if="!allTools?.length" />

    <template v-else>
      <div class="tools-container">
        <n-flex class="tools-list-header" :wrap="false" align="center" :size="5">
          <b>工具名称</b>
          <template v-if="mode !== MODE.All">
            <n-button size="small" quaternary @click="handleSelectAll">{{ mode === MODE.Include ? '全选' : '全部排除' }}</n-button>
            <n-button size="small" quaternary @click="handleClearAll">{{ mode === MODE.Exclude ? '取消全选' : '清空排除' }}</n-button>
          </template>
        </n-flex>

        <n-scrollbar style="height: 400px;">
          <!--工具列表-->
          <div class="tools-list">
            <div v-for="tool of allTools" :key="tool" class="tool-item">
              <n-checkbox :disabled="mode===MODE.All" :checked="selectedTools.has(tool)" @update:checked="(val: boolean) => handleCheckTool(tool, val)">{{ tool }}</n-checkbox>
            </div>
          </div>
          <!--工具列表 End-->
        </n-scrollbar>
      </div>

      <!--选中的工具统计-->
      <n-p class="tools-summary">
        <n-text v-if="mode===MODE.All" :depth="2">
          共 {{ allTools.length }} 个工具，全部启用
        </n-text>
        <n-text v-else-if="mode===MODE.Include" :depth="2">
          共 {{ allTools.length }} 个工具，已选用 {{ selectedTools.size }} 个
        </n-text>
        <n-text v-else-if="mode===MODE.Exclude" :depth="2">
          共 {{ allTools.length }} 个工具，已排除 {{ selectedTools.size }} 个
        </n-text>
      </n-p>
      <!--选中的工具统计 End-->

    </template>
  </n-flex>
</template>

<style scoped lang="less">
.manage-tools {

  .tools-header {
    margin-top: 10px;
  }

  .tools-container {
    border: 1px solid var(--border-color);
    border-radius: 8px;
    overflow: hidden;

    .tools-list-header {
      background-color: var(--bg-secondary);
      padding: 0 10px;
      height: 40px;

      b {
        font-weight: 600;
        color: var(--text-muted);
        margin-right: auto;
      }
    }

    .tools-list {
      padding: 8px 0;

      .tool-item {
        padding: 5px 10px;
        transition: background-color 0.15s;

        &:hover {
          background-color: var(--bg-secondary);
        }
      }
    }
  }

  .tools-summary {
    margin: 0;
    font-size: 12px;
    text-align: center;
  }
}
</style>

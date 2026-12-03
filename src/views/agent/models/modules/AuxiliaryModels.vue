<!--
辅助模型
- 辅助模型配置列表
-->
<script lang="ts">
import { type AuxiliaryModelTask, type AuxiliaryModelsConfig, type AuxiliaryModelSettings, getAuxiliaryModelsApi } from '@/api/config.ts'

// 辅助任务 Label 映射
const TASK_LABEL = {
  compression: '压缩',
  vision: '视觉',
  web_extract: '网页提取',
  skills_hub: '技能中心',
  approval: '审批',
  mcp: 'MCP',
  title_generation: '标题生成',
  triage_specifier: 'Triage 扩写',
  kanban_decomposer: '看板拆解',
  profile_describer: 'Profile 描述',
  curator: '策展',
  session_search: '会话搜索',
  flush_memories: '写入记忆'
} as const


function taskLabel(task: AuxiliaryModelTask): string {
  return TASK_LABEL[task.key as keyof typeof TASK_LABEL] || task.label || task.key
}

function configuredLabel(settings?: AuxiliaryModelSettings): string {
  if (!settings || Object.keys(settings).length === 0) return '自动'
  const provider = settings.provider || (settings.base_url ? '自定义端点' : '默认')
  return settings.model ? `${provider} / ${settings.model}` : provider
}

function timeoutLabel(task: AuxiliaryModelTask, settings?: AuxiliaryModelSettings): string {
  const timeout = settings?.timeout ?? task.default_timeout
  const downloadTimeout = task.key === 'vision'
    ? (settings?.download_timeout ?? task.default_download_timeout)
    : undefined
  if (!timeout && !downloadTimeout) return '默认'
  const values = []
  if (timeout) values.push(`${timeout}s`)
  if (downloadTimeout) values.push(`下载 ${downloadTimeout}s`)
  return values.join(' / ')
}
</script>

<script setup lang="ts">
import { useProfilesStore } from '@/store/modules/profiles.ts'

const profilesStore = useProfilesStore()
const loading = ref(false)
// 辅助任务
const tasks = ref<AuxiliaryModelTask[]>([])
// 辅助模型配置
const auxiliary = ref<AuxiliaryModelsConfig>({})

loadAuxiliaryModels()

watch(() => profilesStore.activeProfileName, () => {
  loadAuxiliaryModels()
})

// 加载辅助模型
async function loadAuxiliaryModels() {
  loading.value = true
  try {
    const res = await getAuxiliaryModelsApi()
    tasks.value = res.tasks
    auxiliary.value = res.auxiliary
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="auxiliary-models">
    <n-spin :show="loading">
      <n-flex class="auxiliary-header" justify="space-between" align="center" :size="16">
        <div>
          <n-h6>辅助模型</n-h6>
          <n-text :depth="2">为压缩、视觉、审批、MCP 和后台维护等辅助任务单独指定模型</n-text>
        </div>
        <n-button size="small" secondary :loading="loading" @click="loadAuxiliaryModels()">刷新</n-button>
      </n-flex>

      <n-table class="auxiliary-table">
        <colgroup>
          <col />
          <col width="600" />
          <col width="500" />
          <col width="150" />
        </colgroup>
        <n-thead>
          <n-tr>
            <n-th>任务</n-th>
            <n-th>PROVIDER / 默认模型</n-th>
            <n-th>超时</n-th>
            <n-th style="text-indent: 10px;">操作</n-th>
          </n-tr>
        </n-thead>
        <n-tbody>
          <n-tr v-for="task of tasks" :key="task.key">
            <n-td>{{ taskLabel(task) }}</n-td>
            <n-td>{{ configuredLabel(auxiliary[task.key]) }}</n-td>
            <n-td>{{ timeoutLabel(task, auxiliary[task.key]) }}</n-td>
            <n-td>
              <n-flex>
                <n-button size="small" quaternary>编辑</n-button>
                <n-button size="small" quaternary type="error">清除</n-button>
              </n-flex>
            </n-td>
          </n-tr>
        </n-tbody>
      </n-table>
    </n-spin>
  </div>
</template>

<style scoped lang="less">
.auxiliary-models {
  background-color: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 10px;
  margin-bottom: 16px;
  overflow: hidden;

  .auxiliary-header {
    padding: 15px;
    border-bottom: 1px solid var(--border-light);

    div {
      h6 {
        --n-font-size: 15px !important;
        --n-margin: 0 0 4px !important;
      }
    }
  }
}
</style>

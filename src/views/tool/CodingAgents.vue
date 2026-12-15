<!--
编程工具（@2026-12-15）
- 工具列表
  - 安装状态
  - 编辑配置文件
-->
<script lang="ts">
import type { SessionCodingAgentId } from '@/models/Session.ts'
import { type CodingAgentToolStatus, getCodingAgentsStatusApi, getCodingAgentConfigFileApi } from '@/api/coding-agent.ts'

// 编程工具 配置文件
type ConfigFileEntry = {
  key: string
  path: string
  language: string
}

// 编程工具 编辑状态
type ConfigEditorState = {
  selectedFile: ConfigFileEntry
  content: string
  originalContent: string
  loading: boolean
  saving: boolean
  absolutePath?: string
  exists?: boolean
}

// 编程工具 Logo
const AGENT_LOGOS: Record<CodingAgentToolStatus['name'], string> = {
  'Claude Code': '/coding-agents/claude-code.svg',
  Codex: '/coding-agents/codex-openai.png'
}

// 编程工具 配置文件映射
const CONFIG_FILES: Record<SessionCodingAgentId, ConfigFileEntry[]> = {
  'claude-code': [
    { key: 'settings', path: '~/.claude/settings.json', language: 'json' },
    { key: 'mcp', path: '~/.claude.json', language: 'json' },
    { key: 'prompt', path: '~/.claude/CLAUDE.md', language: 'markdown' }
  ],
  codex: [
    { key: 'auth', path: '~/.codex/auth.json', language: 'json' },
    { key: 'config', path: '~/.codex/config.toml', language: 'ini' },
    { key: 'agents', path: '~/.codex/AGENTS.md', language: 'markdown' }
  ]
}

</script>
<script setup lang="ts">
import { Refresh } from '@vicons/ionicons5'

defineOptions({ name: 'CodingAgentsView' })

// 编程工具列表
const tools = ref<CodingAgentToolStatus[]>([])
const loading = ref(false)
// 编程工具配置-编辑状态
const configEditorStatus = reactive<Record<SessionCodingAgentId, ConfigEditorState>>({
  'claude-code': {
    selectedFile: CONFIG_FILES['claude-code'][0],
    content: '',
    originalContent: '',
    loading: false,
    saving: false
  },
  'codex': {
    selectedFile: CONFIG_FILES['codex'][0],
    content: '',
    originalContent: '',
    loading: false,
    saving: false
  }
})

getTools()
loadConfigFile('claude-code', CONFIG_FILES['claude-code'][0])
loadConfigFile('codex', CONFIG_FILES['codex'][1])

// 获取编程工具
async function getTools() {
  loading.value = true
  try {
    const res = await getCodingAgentsStatusApi()
    tools.value = res.tools
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

// 获取编程工具配置文件
async function loadConfigFile(id: SessionCodingAgentId, file: ConfigFileEntry) {
  const state = configEditorStatus[id]
  state.selectedFile = file
  state.loading = true

  try {
    const res = await getCodingAgentConfigFileApi(id, file.key)
    state.content = res.content
    state.originalContent = res.content
    state.absolutePath = res.absolutePath
    state.exists = res.exists
  } catch (e) {
    console.error(e)
  } finally {
    state.loading = false
  }
}
</script>

<template>
  <div class="coding-agents-view h-full">
    <n-page-header class="page-header">
      <template #title>编程工具</template>
      <template #extra>
        <n-button size="small" :loading="loading" @click="getTools()">
          <template #icon>
            <n-icon>
              <Refresh />
            </n-icon>
          </template>
          刷新
        </n-button>
      </template>
    </n-page-header>

    <div class="coding-main">
      <n-p>并非所有提供商和模型都兼容。</n-p>

      <div v-if="loading && !tools.length" class="coding-spin">
        <n-spin />
      </div>

      <n-empty v-if="!tools?.length" />

      <div v-else class="coding-agents">

        <n-card v-for="tool of tools" :key="tool.id">

          <n-flex class="coding-agent" vertical :size="20">
            <n-flex class="agent-head">
              <img :src="AGENT_LOGOS[tool.name]" alt="">
              <div>
                <n-h3>{{ tool.name }}</n-h3>
                <n-tag size="small">{{ tool.provider }}</n-tag>
              </div>
            </n-flex>

            <n-flex class="agent-state" justify="space-between">
              <div>
                <n-p>安装情况</n-p>
                <template v-if="tool.installed">
                  <n-tag type="success" size="small">已安装</n-tag>
                  <small>&emsp;{{ tool.version }}</small>
                </template>
                <n-tag v-else type="warning" size="small">未安装</n-tag>
              </div>
              <n-button v-if="tool.installed" secondary size="small" type="error">卸载</n-button>
              <n-button v-else secondary size="small" type="primary">一键安装</n-button>
            </n-flex>

            <div class="agent-config">
              <n-p>配置文件</n-p>
              <n-flex>
                <n-tag
                  v-for="file of CONFIG_FILES[tool.id]"
                  :key="file.key"
                  :checked="configEditorStatus[tool.id].selectedFile?.key === file.key"
                  checkable
                  size="small"
                  @click="loadConfigFile(tool.id, file)"
                >{{ file.path }}
                </n-tag>
              </n-flex>
            </div>

            <n-flex class="config-editor" vertical>
              <n-flex class="editor-head">
                <n-text v-if="configEditorStatus[tool.id].selectedFile">{{ configEditorStatus[tool.id].selectedFile.path }}</n-text>
                <n-tag v-if="!configEditorStatus[tool.id].exists" size="small" type="warning">未配置</n-tag>
              </n-flex>

              <n-spin :show="configEditorStatus[tool.id].loading">
                <n-input
                  v-model:value="configEditorStatus[tool.id].content"
                  :disabled="configEditorStatus[tool.id].loading"
                  type="textarea"
                  :rows="10"
                />
              </n-spin>
            </n-flex>

            <n-flex justify="end">
              <n-button :disabled="configEditorStatus[tool.id].originalContent === configEditorStatus[tool.id].content">保存</n-button>
              <n-button :disabled="!tool.installed">启动</n-button>
            </n-flex>

          </n-flex>

        </n-card>

      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
.coding-agents-view {
  display: flex;
  flex-flow: column;

  .coding-main {
    flex: 1;
    padding: 20px;
    position: relative;

    .coding-spin {
      position: absolute;
      z-index: 1;
      inset: 0;
      display: grid;
      place-content: center;
    }

    .coding-agents {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 14px;

      .coding-agent {
        .agent-head {
          img {
            width: 36px;
            height: 36px;
            object-fit: contain;
            border-radius: 8px;
            background-color: var(--bg-secondary);
            padding: 6px;
          }

          h3 {
            margin: 0 0 8px;
          }
        }

        .agent-state {
          p {
            margin: 0 0 5px;
          }
        }

        .agent-config {
          p {
            margin: 0 0 5px;
          }
        }
      }
    }
  }
}
</style>

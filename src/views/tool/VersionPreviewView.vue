<!--
版本预览（@2026-12-16）
- 版本预览状态
- 日志输出
-->
<script setup lang="ts">
import { type PreviewTag, type PreviewStatus, getPreviewTagsApi, getPreviewStatusApi } from '@/api/system.ts'

// Tags
const tags = ref<PreviewTag[]>([])
const tagsLoading = ref(false)
const selectedTag = ref<PreviewTag['name']>('')
// 状态
const status = ref<PreviewStatus | null>(null)
// Tags 选项
const tagOptions = computed(() => tags.value.map(tag => ({
  label: tag.name,
  value: tag.name
})))

getTags()

getStatus()

// 获取：版本预览 Tags
async function getTags() {
  tagsLoading.value = true
  try {
    const res = await getPreviewTagsApi()
    tags.value = res.tags
    if (!selectedTag.value && tags.value[0]) {
      selectedTag.value = tags.value[0].name
    }
  } catch (e) {
    console.error(e)
  } finally {
    tagsLoading.value = false
  }
}

// 获取：版本预览 状态
async function getStatus() {
  try {
    status.value = await getPreviewStatusApi()
    if (!selectedTag.value && status.value.current_tag) {
      selectedTag.value = status.value.current_tag
    }
  } catch (e) {
    console.error(e)
  }
}

</script>

<template>
  <div class="version-preview-view h-full">
    <n-page-header class="page-header">
      <template #title>版本预览</template>
    </n-page-header>

    <div class="vp-main">

      <n-flex class="control-row">
        <n-select v-model:value="selectedTag" :options="tagOptions" :loading="tagsLoading" filterable style="width: 300px;" />
        <n-button type="primary">准备代码</n-button>
        <n-button>安装依赖</n-button>
        <n-button type="success">开启预览</n-button>
        <n-button>停止</n-button>
        <n-button>刷新</n-button>
      </n-flex>

      <n-p style="margin: 5px 0;">
        将选中的 GitHub tag 克隆到 Web UI 预览工作目录，安装依赖并以开发端口运行。
      </n-p>

      <n-alert type="info" :bordered="false">
        预览代码存放在 Web UI 数据目录下。正式环境仍使用 8648，预览开发环境使用前端 8651、后端 8650。
      </n-alert>

      <n-descriptions v-if="status" :column="1" bordered size="small">
        <n-descriptions-item label="预览路径">
          <n-text code>{{ status.preview_dir }}</n-text>
        </n-descriptions-item>
        <n-descriptions-item label="预览数据目录">
          <n-text code>{{ status.webui_home }}</n-text>
        </n-descriptions-item>

        <n-descriptions-item label="当前 Tag">
          <n-tag v-if="status.current_tag">{{ status.current_tag }}</n-tag>
          <n-text v-else>-</n-text>
        </n-descriptions-item>

        <n-descriptions-item label="仓库就绪">
          <n-tag v-if="status.has_package" type="success" size="small">是</n-tag>
          <n-tag v-else>否</n-tag>
        </n-descriptions-item>

        <n-descriptions-item label="依赖已安装">
          <n-tag v-if="status.installed" type="success" size="small">是</n-tag>
          <n-tag v-else>否</n-tag>
        </n-descriptions-item>

        <n-descriptions-item label="运行状态">
          <n-tag v-if="status.running" type="success">PID {{ status.pid }}</n-tag>
          <n-tag v-else>未运行</n-tag>
        </n-descriptions-item>

        <n-descriptions-item label="打开预览">
          <a :href="status.frontend_url" target="_blank" rel="noopener noreferrer">{{ status.frontend_url }}</a>
        </n-descriptions-item>

        <n-descriptions-item label="操作日志路径">
          <n-text code>{{ status.action_log_path }}</n-text>
        </n-descriptions-item>

        <n-descriptions-item label="开发服务日志">
          <n-text code>{{ status.dev_log_path }}</n-text>
        </n-descriptions-item>
      </n-descriptions>

      <n-card
        title="日志输出"
        class="logs"
        style="--n-title-font-size: 15px;--n-title-font-weight: 300;--n-padding-top: 12px; --n-padding-right: 14px; --n-padding-bottom: 12px; --n-padding-left: 14px;"
        content-style="padding: 0;"
      >
        <dl>
          <dt>操作日志</dt>
          <dd>
            <n-log v-if="status?.action_log" :log="status.action_log" :rows="20" />
            <n-text v-else>-</n-text>
          </dd>
        </dl>

        <dl>
          <dt>开发服务日志</dt>
          <dd>
            <n-log v-if="status?.dev_log" :log="status.dev_log" :rows="20" />
            <n-text v-else>-</n-text>
          </dd>
        </dl>
      </n-card>

    </div>

  </div>
</template>

<style scoped lang="less">
.version-preview-view {
  display: flex;
  flex-flow: column;

  .vp-main {
    flex: 1;
    padding: 20px;
    overflow-y: auto;
    display: flex;
    flex-flow: column;
    gap: 15px;

    .logs {
      dl {
        &:nth-child(1) {
          border-bottom: 1px solid var(--border-color);
        }

        dt {
          padding: 10px;
          font-weight: 400;
          color: var(--text-secondary);
          background-color: var(--bg-secondary);
        }

        dd {
          min-height: 120px;
          padding: 12px 14px;
        }
      }
    }
  }
}
</style>

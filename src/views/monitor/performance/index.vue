<!--
性能监控（@2026-12-12）
- 监控状态
  - 系统 CPU
  - 系统内存
  - 活跃会话
  - Workers
- 进程
  - 列表
- Workers
  - 列表
- 会话
  - 列表
-->
<script lang="ts">
import { type PerformanceRuntimeSnapshot, getPerformanceRuntimeApi } from '@/api/performance-monitor.ts'
import { formatDuration, formatPercent, formatBytes } from '@/utils/format.ts'

function formatTime(seconds?: number): string {
  if (!seconds) return '-'
  return new Date(seconds * 1000).toLocaleString()
}
</script>

<script setup lang="ts">
import { Refresh } from '@vicons/ionicons5'

defineOptions({ name: 'PerformanceView' })

// 性能监控数据
const snapshot = ref<PerformanceRuntimeSnapshot | null>(null)
const loading = ref(false)
const autoRefresh = ref(true)

const workerCount = computed(() => snapshot.value?.bridge.workers.length ?? 0)
const runningWorkerCount = computed(() => snapshot.value?.bridge.workers.filter(_ => _.running).length ?? 0)

let timer: ReturnType<typeof setTimeout> | null = null

getPerformanceRuntime()

onMounted(() => {
  setAutoRefresh(true)
})

onBeforeUnmount(() => {
  if (timer) {
    clearInterval(timer)
  }
})

// 获取性能监控数据
async function getPerformanceRuntime() {
  loading.value = true
  try {
    snapshot.value = await getPerformanceRuntimeApi()
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

// 自动刷新
function setAutoRefresh(enabled: boolean) {
  autoRefresh.value = enabled
  if (timer) {
    clearTimeout(timer)
    timer = null
  }
  if (autoRefresh.value) {
    timer = setInterval(() => getPerformanceRuntime(), 5000)
  }
}
</script>

<template>
  <div class="performance-view h-full">
    <n-page-header class="page-header">
      <template #title>性能监控</template>
      <template #extra>
        <n-flex>
          <n-button size="small" secondary :type="autoRefresh ? 'primary' : 'default'" @click="setAutoRefresh(!autoRefresh)">自动刷新</n-button>
          <n-button size="small" :loading="loading" @click="getPerformanceRuntime()">
            <template #icon>
              <n-icon>
                <Refresh />
              </n-icon>
            </template>
            刷新
          </n-button>
        </n-flex>
      </template>
    </n-page-header>

    <div class="performance-main">
      <div v-if="loading && !snapshot" class="performance-spin">
        <n-spin />
      </div>

      <n-empty v-if="!snapshot" />

      <template v-else>

        <!--卡片-->
        <div class="summary-cards">
          <n-card class="summary-card" style="--n-title-font-size: 14px;--n-title-font-weight: 300;--n-padding-top: 12px; --n-padding-right: 14px; --n-padding-bottom: 12px; --n-padding-left: 14px;">
            <n-p>系统 CPU</n-p>
            <n-h2>{{ formatPercent(snapshot.system.cpuPercent) }}</n-h2>
            <n-progress :percentage="snapshot.system.cpuPercent" :show-indicator="false" :height="6" :color="{ stops: ['var(--accent-primary)', 'var(--accent-primary)'] }" />
          </n-card>

          <n-card class="summary-card" style="--n-title-font-size: 14px;--n-title-font-weight: 300;--n-padding-top: 12px; --n-padding-right: 14px; --n-padding-bottom: 12px; --n-padding-left: 14px;">
            <n-p>系统内存</n-p>
            <n-h2>{{ formatPercent(snapshot.system.memoryPercent) }}</n-h2>
            <n-p>{{ formatBytes(snapshot.system.usedMemoryBytes) }} / {{ formatBytes(snapshot.system.totalMemoryBytes) }}</n-p>
            <n-progress :percentage="snapshot.system.memoryPercent" :show-indicator="false" :height="6" :color="{ stops: ['var(--accent-primary)', 'var(--accent-primary)'] }" />
          </n-card>

          <n-card class="summary-card" style="--n-title-font-size: 14px;--n-title-font-weight: 300;--n-padding-top: 12px; --n-padding-right: 14px; --n-padding-bottom: 12px; --n-padding-left: 14px;">
            <n-p>活跃会话</n-p>
            <n-h2>{{ snapshot.sessions.active }}</n-h2>
            <n-p>运行中：{{ snapshot.sessions.running }}</n-p>
          </n-card>

          <n-card class="summary-card" style="--n-title-font-size: 14px;--n-title-font-weight: 300;--n-padding-top: 12px; --n-padding-right: 14px; --n-padding-bottom: 12px; --n-padding-left: 14px;">
            <n-p>Workers</n-p>
            <n-h2>{{ runningWorkerCount }} / {{ workerCount }}</n-h2>
            <n-p>Worker 总内存：{{ formatBytes(snapshot.bridge.totalWorkerMemoryRssBytes) }}</n-p>
          </n-card>
        </div>
        <!--卡片 End-->

        <!--进程列表-->
        <n-card title="进程" style="--n-title-text-color: var(--text-primary);--n-title-font-size: 14px;--n-title-font-weight: 600;--n-padding-top: 12px; --n-padding-right: 14px; --n-padding-bottom: 12px; --n-padding-left: 14px;">
          <template #header-extra>
            {{ snapshot.system.platform }} {{ snapshot.system.arch }} · {{ snapshot.system.cpuCount }} CPU · 运行 {{ formatDuration(snapshot.system.uptimeSeconds) }}
          </template>
          <n-table :bordered="false" single-column :bottom-bordered="false">
            <colgroup>
              <col />
              <col width="100" />
              <col width="100" />
              <col width="80" />
            </colgroup>
            <tbody>
            <tr>
              <td>
                <n-h6 style="--n-font-size: 14px;--n-margin: 0;">Web UI</n-h6>
                <n-text>PID {{ snapshot.web.pid }}</n-text>
              </td>
              <td>{{ formatPercent(snapshot.web.cpuPercent) }}</td>
              <td>{{ formatBytes(snapshot.web.memory.rss) }}</td>
              <td>
                <n-tag type="success">运行中</n-tag>
              </td>
            </tr>

            <tr>
              <td>
                <n-h6 style="--n-font-size: 14px;--n-margin: 0;">Bridge Broker</n-h6>
                <n-text>{{ snapshot.bridge.endpoint }}</n-text>
              </td>
              <td>{{ formatPercent(snapshot.bridge.broker.process?.cpuPercent) }}</td>
              <td>896MB</td>
              <td>
                <n-tag v-if="snapshot.bridge.reachable && snapshot.bridge.broker.running" type="success">运行中</n-tag>
                <n-tag v-else>已停止</n-tag>
              </td>
            </tr>
            </tbody>
          </n-table>
        </n-card>
        <!--进程列表 End-->

        <!--Worker 列表-->
        <n-card title="Worker 内存" style="--n-title-text-color: var(--text-primary);--n-title-font-size: 14px;--n-title-font-weight: 600;--n-padding-top: 12px; --n-padding-right: 14px; --n-padding-bottom: 12px; --n-padding-left: 14px;">
          <template #header-extra>
            更新时间 {{ new Date(snapshot.timestamp).toLocaleTimeString() }}
          </template>

          <n-empty v-if="!snapshot.bridge.workers.length">暂无 Worker</n-empty>

          <n-table v-else :bordered="false" :bottom-bordered="false" single-column>
            <colgroup>
              <col />
              <col />
              <col />
              <col />
              <col />
              <col />
              <col width="80" />
            </colgroup>
            <thead>
            <tr>
              <th>Profile</th>
              <th>PID</th>
              <th>CPU</th>
              <th>内存</th>
              <th>运行中/活跃</th>
              <th>最后使用</th>
              <th>状态</th>
            </tr>
            </thead>
            <tbody>
            <tr v-for="worker of snapshot.bridge.workers" :key="worker.pid">
              <td>{{ worker.profile || '-' }}</td>
              <td>{{ worker.pid || '-' }}</td>
              <td>{{ formatPercent(worker.cpuPercent) }}</td>
              <td>{{ formatBytes(worker.memoryRssBytes) }}</td>
              <td>{{ worker.runningSessionCount }}</td>
              <td>{{ formatTime(worker.lastUsedAt) }}</td>
              <td>
                <n-tag v-if="worker.running" type="success">运行中</n-tag>
                <n-tag v-else>已停止</n-tag>
              </td>
            </tr>
            </tbody>
          </n-table>
        </n-card>
        <!--Worker 列表 End-->

        <!--会话 列表-->
        <n-card title="按 Profile 统计会话" style="--n-title-text-color: var(--text-primary);--n-title-font-size: 14px;--n-title-font-weight: 600;--n-padding-top: 12px; --n-padding-right: 14px; --n-padding-bottom: 12px; --n-padding-left: 14px;">
          <n-empty v-if="!Object.keys(snapshot.sessions.byProfile).length">暂无活跃会话</n-empty>
          <n-table :bordered="false" :bottom-bordered="false" single-column>
            <colgroup>
              <col />
              <col width="50" />
            </colgroup>
            <tbody>
            <tr v-for="(count, profile) of snapshot.sessions.byProfile" :key="profile">
              <td>{{ profile }}</td>
              <td>{{ count }}</td>
            </tr>
            </tbody>
          </n-table>
        </n-card>
        <!--会话 列表 End-->
      </template>
    </div>
  </div>
</template>

<style scoped lang="less">
.performance-view {
  display: flex;
  flex-flow: column;
  gap: 12px;

  .performance-main {
    flex: 1;
    display: flex;
    flex-flow: column;
    gap: 16px;
    padding: 20px;
    position: relative;

    .performance-spin {
      position: absolute;
      z-index: 1;
      inset: 0;
      display: grid;
      place-content: center;
    }

    .summary-cards {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 12px;

      .summary-card {
        h2 {
          margin: 6px 0;
          font-size: 24px;
        }

        p {
          margin: 6px 0;
        }
      }
    }
  }
}
</style>

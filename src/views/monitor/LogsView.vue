<!--
日志（@2026-12-05）
- 过滤
- 搜索
- 刷新
- 列表
-->
<script lang="ts">
import { LogFile, LogEntry } from '@/models/Log.ts'
import { getLogsApi, getLogFilesApi } from '@/api/logs.ts'

// 行数-选项
const LINE_OPTIONS = [
  { label: '50', value: 50 },
  { label: '100', value: 100 },
  { label: '200', value: 200 },
  { label: '500', value: 500 }
]

// 日志 `level` -> NText `type` 映射
function levelType(level: LogEntry['level']) {
  switch (level) {
    case LogEntry.LEVEL.Error:
      return 'error'
    case LogEntry.LEVEL.Warning:
      return 'warning'
    case LogEntry.LEVEL.Info:
      return 'info'
    default:
      return 'default'
  }
}

// 日志 `level` -> class 映射
function levelClass(level: LogEntry['level']) {
  switch (level) {
    case LogEntry.LEVEL.Error:
      return 'log-error'
    case LogEntry.LEVEL.Warning:
      return 'log-warning'
    default:
      return ''
  }
}

/**
 * 日志搜索器
 */
class LogSearcher<T> {
  // 列表
  #items: T[]
  // 可搜索字符串
  #texts: string[]
  // 搜索关键词
  #keyword: string = ''
  // 命中的列表项索引
  #indexes: number[] | null = null

  constructor(items: T[], keys: readonly (keyof T)[]) {
    this.#items = items ?? []
    this.#texts = this.#items.map(item => keys.map(key => String(item[key] ?? '').trim().toLowerCase()).join('\u0001'))
  }

  /**
   * 搜索
   * @param rawKeyword 原始搜索关键词
   */
  search(rawKeyword: string): T[] {
    const keyword = String(rawKeyword ?? '').trim().toLowerCase()

    // 同一个 keyword，直接返回上次结果
    if (keyword === this.#keyword) {
      return this.#result()
    }

    let indexes: number[] | null

    if (!keyword) {
      indexes = null
    } else if (
      // 增量：上次有结果，且新 keyword 是在上次基础上继续输入
      this.#keyword && keyword.startsWith(this.#keyword) && this.#indexes !== null
    ) {
      indexes = []
      for (const idx of this.#indexes) {
        if (this.#texts[idx].includes(keyword)) {
          indexes.push(idx)
        }
      }
    } else {
      // 全量
      indexes = []
      for (let i = 0; i < this.#texts.length; i++) {
        if (this.#texts[i].includes(keyword)) {
          indexes.push(i)
        }
      }
    }

    this.#indexes = indexes
    this.#keyword = keyword
    return this.#result()
  }

  // 结果
  #result() {
    if (this.#indexes === null) return this.#items
    return this.#indexes.map(idx => this.#items[idx])
  }
}
</script>

<script setup lang="ts">
import { Refresh } from '@vicons/ionicons5'

// 日志类型（文件）
const logFiles = shallowRef<LogFile[]>([])
// 日志
const logs = shallowRef<LogEntry[]>([])
const loading = ref(false)
const keyword = ref('')
// 查询参数
const query = reactive<{
  file: string
  level: string
  lines: number
}>({
  file: 'agent',
  level: '',
  lines: 100
})
const searcher = shallowRef<LogSearcher<LogEntry> | null>(null)
const logOptions = computed(() => logFiles.value.map(file => ({ label: `${file.name} (${file.size})`, value: file.name })))
const levelOptions = computed(() => [{ label: '全部', value: '' }, ...Object.entries(LogEntry.LEVEL).map(([_, value]) => ({ label: value, value }))])

const filtered = computed(() => {
  if (!searcher.value) return []
  return searcher.value.search(keyword.value)
})

watch(query, () => {
  getLogs()
})


init()

async function init() {
  logFiles.value = await getLogFilesApi()
  await getLogs()
}

// 获取日志列表
async function getLogs() {
  loading.value = true
  try {
    const res = await getLogsApi(query.file, { lines: query.lines, level: query.level || undefined })
    logs.value = LogEntry.from(res)
    searcher.value = new LogSearcher(logs.value, ['message', 'logger', 'raw'])
    // console.log('logs:', logs.value)
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="logs-view h-full">
    <n-page-header class="page-header">
      <template #title>日志</template>
      <template #extra>
        <n-form inline size="small">
          <n-form-item>
            <n-select v-model:value="query.file" :options="logOptions" style="width: 200px;" />
          </n-form-item>
          <n-form-item>
            <n-select v-model:value="query.level" :options="levelOptions" style="width: 200px;" />
          </n-form-item>
          <n-form-item>
            <n-select v-model:value="query.lines" :options="LINE_OPTIONS" style="width: 200px;" />
          </n-form-item>
          <n-form-item>
            <n-input v-model:value="keyword" clearable placeholder="搜索.." style="width: 200px;" />
          </n-form-item>
          <n-form-item>
            <n-button :loading="loading" @click="getLogs()">
              <template #icon>
                <n-icon>
                  <Refresh />
                </n-icon>
              </template>
              刷新
            </n-button>
          </n-form-item>
        </n-form>
      </template>
    </n-page-header>

    <div class="logs-main">
      <div v-if="loading && !logs.length" class="logs-spin">
        <n-spin />
      </div>

      <n-empty v-if="!filtered.length" style="padding: 20px;" />

      <div v-else class="logs-list">
        <n-flex v-for="(log, idx) of filtered" :key="idx" class="log-entry" :class="levelClass(log.level)" :wrap="false" align="center">
          <n-text v-if="log.timestamp" class="log-time">{{ log.timestamp }}</n-text>
          <n-tag v-if="log.level" class="log-level" :type="levelType(log.level)" :bordered="false" size="tiny">{{ log.level }}</n-tag>
          <n-text v-if="log.logger" class="log-logger"><n-ellipsis>{{ log.logger }}</n-ellipsis></n-text>
          <n-text class="log-message" :type="levelType(log.level)" :depth="2">{{ log.message }}</n-text>
        </n-flex>
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
.logs-view {
  display: flex;
  flex-flow: column;

  .logs-main {
    flex: 1;
    position: relative;
    min-height: 0;

    .logs-spin {
      display: grid;
      place-content: center;
      position: absolute;
      z-index: 1;
      inset: 0;
    }

    .logs-list {
      padding: 4px 0;
      height: 100%;
      overflow-y: auto;

      .log-entry {
        padding: 3px 20px;
        font-family: var(--font-code);
        font-size: 12px;
        border-left: 1px solid transparent;

        &.log-error {
          border-left-color: var(--error);
        }

        &.log-warning {
          border-left-color: var(--warning);
        }

        &:hover {
          background-color: rgba(var(--accent-primary-rgb), 0.08);
        }

        .log-time {
          flex-shrink: 0;
          width: 130px;
        }

        .log-level {
          flex-shrink: 0;
          width: 50px;
          justify-content: center;
        }

        .log-logger {
          flex-shrink: 0;
          max-width: 160px;
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;
        }

        .log-message {
          word-break: break-word;
          white-space: normal;
          min-width: 0;
        }
      }
    }
  }
}
</style>

<!--
记忆(@2026-11-29)
- 列表
- 保存记忆
-->
<script lang="ts">
import { getMemoryApi, saveMemoryApi } from '@/api/memeory.ts'

const MEMORY_TYPE = {
  // 我的笔记
  Memory: 'memory',
  // 用户画像
  User: 'user',
  // 灵魂
  Soul: 'soul'
} as const

// 单个类型记忆数据 Model
export class MemorySection {
  // 类型
  type: typeof MEMORY_TYPE[keyof typeof MEMORY_TYPE]
  // 内容
  content: string
  // 更新时间
  mtime: number | null

  constructor(_: MemorySection) {
    const { type, content, mtime } = { ..._ }
    this.type = type
    this.content = content
    this.mtime = mtime
  }
}

// 全部类型记忆数据
type MemoryData = {
  [MEMORY_TYPE.Memory]: MemorySection,
  [MEMORY_TYPE.User]: MemorySection,
  [MEMORY_TYPE.Soul]: MemorySection
}
</script>

<script setup lang="ts">
import { Refresh } from '@vicons/ionicons5'
import { Notes, User } from '@vicons/tabler'
import MemoryCard from './modules/MemoryCard.vue'

// 获取中...
const loading = ref(false)

// 全部类型记忆数据
const data = ref<MemoryData | null>(null)

// 当前编辑类型
const editing = ref<MemorySection['type'] | null>(null)

getMemory()

// 获取记忆数据
async function getMemory() {
  loading.value = true
  try {
    const res = await getMemoryApi()
    data.value = {
      [MEMORY_TYPE.Memory]: new MemorySection({
        type: MEMORY_TYPE.Memory,
        content: res.memory,
        mtime: res.memory_mtime
      }),
      [MEMORY_TYPE.User]: new MemorySection({
        type: MEMORY_TYPE.User,
        content: res.user,
        mtime: res.user_mtime
      }),
      [MEMORY_TYPE.Soul]: new MemorySection({
          type: MEMORY_TYPE.Soul,
          content: res.soul,
          mtime: res.soul_mtime
        }
      )
    }
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

// 编辑-事件
function onEdit(type: MemorySection['type'] | null) {
  editing.value = type
}

// 保存-事件
async function onSave(type: MemorySection['type'], content: string, cb: () => void) {
  if (!editing.value) return

  try {
    await saveMemoryApi(type, content)
    await getMemory()
    editing.value = null
    cb()
    window.$message?.success('保存成功')
  } catch (e) {
    console.error(e)
    window.$message?.error('保存失败')
  }
}
</script>

<template>
  <div class="memory-view h-full">
    <n-page-header class="page-header">
      <template #title>记忆</template>
      <template #extra>
        <n-button tertiary size="small" :loading="loading" @click="getMemory">
          <template #icon>
            <n-icon>
              <Refresh />
            </n-icon>
          </template>
          刷新
        </n-button>
      </template>
    </n-page-header>

    <div class="memory-main">
      <div class="memory-spin" v-if="loading && !data">
        <n-spin />
      </div>

      <div class="memory-sections">
        <MemoryCard
          v-if="data?.[MEMORY_TYPE.Memory]"
          class="memory-section"
          title="我的笔记"
          :section="data?.[MEMORY_TYPE.Memory]"
          :editing="editing === MEMORY_TYPE.Memory"
          @edit="onEdit"
          @save="onSave"
        >
          <template #icon>
            <Notes />
          </template>
        </MemoryCard>

        <MemoryCard
          v-if="data?.[MEMORY_TYPE.User]"
          class="memory-section"
          title="用户画像"
          :section="data?.[MEMORY_TYPE.User]"
          :editing="editing === MEMORY_TYPE.User"
          @edit="onEdit"
          @save="onSave"
        >
          <template #icon>
            <User />
          </template>
        </MemoryCard>

        <MemoryCard
          v-if="data?.[MEMORY_TYPE.Soul]"
          class="memory-section"
          title="灵魂"
          :section="data?.[MEMORY_TYPE.Soul]"
          :editing="editing === MEMORY_TYPE.Soul"
          @edit="onEdit"
          @save="onSave"
        >
          <template #icon>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" />
              <path d="M8 14s1.5 2 4 2 4-2 4-2" />
              <line x1="9" y1="9" x2="9.01" y2="9" />
              <line x1="15" y1="9" x2="15.01" y2="9" />
            </svg>
          </template>
        </MemoryCard>

      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
.memory-view {
  display: flex;
  flex-direction: column;

  .memory-main {
    flex: 1;
    padding: 20px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    position: relative;

    .memory-spin {
      position: absolute;
      inset: 0;
      display: grid;
      place-content: center;
    }

    .memory-sections {
      flex: 1;
      display: flex;
      gap: 16px;
      min-height: 0;

      .memory-section {
        flex: 1;
        min-height: 0;
      }
    }
  }
}
</style>

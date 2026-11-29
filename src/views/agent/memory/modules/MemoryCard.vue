<!--
记忆卡片
- 标题
- 更新时间
- 内容
- 编辑
  - 保存
  - 取消
-->
<script setup lang="ts">
import { MemorySection } from '../index.vue'
import { Edit } from '@vicons/tabler'
import MarkdownRender from '@/components/hermes/chat/MarkdownRender/index.vue'

const props = defineProps<{
  title: string
  section: MemorySection
  editing: boolean
}>()

const emit = defineEmits<{
  // 编辑(`null` - 取消编辑)
  (e: 'edit', type: MemorySection['type'] | null): void
  // 保存
  (e: 'save', type: MemorySection['type'], content: string, cb: () => void): void
}>()

// 编辑内容
const editContent = ref('')

// 保存中
const saving = ref(false)

// 格式化时间为：{月-日 时:分}
function formatTime(ts: number | null): string {
  if (!ts) return ''
  return new Date(ts).toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 编辑
function handleEdit() {
  emit('edit', props.section.type)
  editContent.value = props.section.content
}

// 提交
function handleSubmit() {
  saving.value = true
  emit('save', props.section.type, editContent.value, () => {
    saving.value = false
  })
}
</script>

<template>
  <div class="mem-card">

    <n-flex class="mem-header" align="center" :size="8">
      <n-icon>
        <slot name="icon" />
      </n-icon>
      <n-text strong style="--n-text-color: var(--text-primary)">{{ title }}</n-text>
      <n-text :depth="2">{{ formatTime(section.mtime) }}</n-text>
      <n-button size="small" style="margin-left: auto;" @click="handleEdit">
        <template #icon>
          <n-icon>
            <Edit />
          </n-icon>
        </template>
        编辑
      </n-button>
    </n-flex>

    <div class="mem-body">
      <!--编辑-->
      <n-flex v-if="editing" class="mem-edit" vertical>
        <div class="mem-textarea">
          <n-input v-model:value="editContent" type="textarea" :resizable="false" style="height: 100%; --n-text-color: var(--text-primary);" />
        </div>
        <n-flex class="mem-actions" justify="end">
          <n-button size="small" @click="emit('edit', null)">取消</n-button>
          <n-button size="small" type="primary" :loading="saving" @click="handleSubmit">确定</n-button>
        </n-flex>
      </n-flex>
      <!--编辑 End-->

      <MarkdownRender v-else :content="section.content" />
    </div>

  </div>
</template>

<style scoped lang="less">
.mem-card {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--border-color);
  border-radius: 20px;
  overflow: hidden;

  .mem-header {
    padding: 10px 16px;
    background-color: var(--bg-secondary);
    border-bottom: 1px solid var(--border-color);
    flex-shrink: 0;
  }

  .mem-body {
    flex: 1;
    overflow-y: auto;
    padding: 15px;
    min-height: 0;

    .mem-edit {
      height: 100%;

      .mem-textarea {
        flex: 1;
      }

      .mem-actions {
        flex-shrink: 0;
      }
    }
  }
}
</style>

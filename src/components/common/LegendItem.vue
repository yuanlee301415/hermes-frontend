<!--
Legend
- 圆角小方块 + 默认文字内容插槽
-->
<script setup lang="ts">
// 预设小方块背景颜色类型
import type { CSSProperties } from 'vue'

const TYPES = ['indigo', 'teal', 'yellow', 'cyan'] as const
defineProps<{
  // 背景颜色类型
  type?: typeof TYPES[number];
  // 自定义颜色
  color?: CSSProperties['color']
}>()
</script>

<template>
  <n-flex class="legend-item" align="center" :size="5" :wrap="false">
    <span v-if="type && TYPES.includes(type)" class="legend-swatch" :class="[`legend-${type}`]"></span>
    <span v-else-if="color" class="legend-swatch" :style="`--legend-color: ${color}`"></span>
    <slot></slot>
  </n-flex>
</template>

<style scoped lang="less">
.legend-item {
  .legend-swatch {
    width: 8px;
    height: 8px;
    border-radius: 2px;
    flex-shrink: 0;
    background-color: var(--legend-color);

    &.legend-indigo {
      --legend-color: #6366f1;
    }

    &.legend-teal {
      --legend-color: #14b8a6;
    }

    &.legend-yellow {
      --legend-color: #eab308;
    }

    &.legend-cyan {
      --legend-color: #06b6d4;
    }
  }
}
</style>

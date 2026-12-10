<!--
模型分布
-->
<script setup lang="ts">
import LegendItem from '@/components/common/LegendItem.vue'
import { formatTokens } from '@/utils/format.ts'
import { useUsageStore } from '@/store/modules/usage.ts'

const usageStore = useUsageStore()

// 缓存命中率
function cacheHitRate(m: { inputTokens: number; cacheTokens: number }): string {
  const total = m.inputTokens + m.cacheTokens
  if (total === 0) return '--'
  return ((m.cacheTokens / total) * 100).toFixed(1) + '%'
}
</script>

<template>
  <n-card class="model-breakdown" title="模型分布" style="--n-padding-top: 15px; --n-padding-right: 15px; --n-padding-bottom: 15px; --n-padding-left: 15px;">

    <n-flex class="model-legend">
      <LegendItem type="indigo">输入</LegendItem>
      <LegendItem type="teal">输出</LegendItem>
      <LegendItem type="yellow">输出</LegendItem>
    </n-flex>

    <n-flex class="model-list" vertical :size="8">
      <n-flex v-for="model of usageStore.modelUsage" :key="model.model" class="model-row" align="center" :size="10">
        <LegendItem class="model-name" :color="model.color"><p>{{ model.model }}</p></LegendItem>
        <div class="model-bar">
          <div class="model-input" :style="`--percent: ${model.inputPercent}%`" :title="`输入：${model.inputPercent}%`"></div>
          <div class="model-output" :style="`--percent: ${model.outputPercent}%`" :title="`输出：${model.outputPercent}%`"></div>
          <div class="model-cache" :style="`--percent: ${model.cachePercent}%`" :title="`缓存读取：${model.cachePercent}%`"></div>
        </div>
        <span
          class="model-tokens"
          :title="`输入：${formatTokens(model.inputTokens)} · 输出：${formatTokens(model.outputTokens)} · 缓存读取：${formatTokens(model.cacheTokens)} · 缓存命中率：${cacheHitRate(model)}`"
        >
          {{ formatTokens(model.totalTokens) }}
          <small v-if="model.cacheTokens">+{{ formatTokens(model.cacheTokens) }}</small>
        </span>
      </n-flex>

    </n-flex>
  </n-card>
</template>

<style scoped lang="less">
.model-breakdown {
  .model-legend {
    margin-bottom: 12px;
  }

  .model-list {
    .model-row {
      .model-name {
        width: 160px;
        flex-shrink: 0;
        > p {
          overflow: hidden;
          font-family: var(--font-code);
          color: var(--text-muted);
          text-overflow: ellipsis;
          white-space: nowrap;
        }
      }

      .model-bar {
        flex: 1;
        height: 16px;
        background-color: var(--bg-secondary);
        border-radius: 3px;
        overflow: hidden;
        display: flex;

        > div {
          height: 100%;
          width: var(--percent);
        }

        .model-input {
          background: #5c6bc0;
        }

        .model-output {
          background: #26a69a;
        }

        .model-cache {
          background: #f6ad55;
        }
      }

      .model-tokens {
        color: var(--text-muted);
        width: 110px;
        text-align: right;
        flex-shrink: 0;

        small {
          color: #f6ad55;
          margin-left: 4px;
          font-size: 10px;
        }
      }
    }
  }
}
</style>

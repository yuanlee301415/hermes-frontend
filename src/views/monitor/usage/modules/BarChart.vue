<!--
每日用量-柱状图
-->
<script setup lang="ts">
import LegendItem from '@/components/common/LegendItem.vue'
import { useUsageStore } from '@/store/modules/usage.ts'
import { formatTokens, formatCost } from '@/utils/format.ts'
import { cacheHitRate } from '../shared.ts'

const usageStore = useUsageStore()

// 最大 Token 数
const maxTokens = computed(() => Math.max(...usageStore.dailyUsage.map(d => d.visualTokens), 1))
</script>

<template>
  <div class="bar-chart">
    <div class="bar-chart-box">
      <div class="bar-col" v-for="d of usageStore.dailyUsage" :key="d.date">
        <n-tooltip>
          <template #trigger>
            <div class="bar-track">
              <div class="bar-stack" :style="`--height: ${d.visualTokens / maxTokens * 100}%`">
                <div class="bar-segment output" :style="`--height: ${d.outputPercent}%`"></div>
                <div class="bar-segment input" :style="`--height: ${d.inputPercent}%`"></div>
                <div class="bar-segment cache" :style="`--height: ${d.cachePercent}%`"></div>
              </div>
            </div>
          </template>
          <div class="bar-tooltip">
            <h2 class="tooltip-date">{{ d.date }}</h2>
            <p class="tooltip-row">输入：{{ formatTokens(d.input_tokens) }}</p>
            <p class="tooltip-row">输出：{{ formatTokens(d.output_tokens) }}</p>
            <p class="tooltip-row">缓存读取：{{ formatTokens(d.cache_read_tokens) }}</p>
            <p class="tooltip-row">缓存写入：{{ formatTokens(d.cache_write_tokens) }}</p>
            <p class="tooltip-row">缓存命中率：{{ cacheHitRate(d) }}</p>
            <p class="tooltip-row">会话：{{ d.sessions }}</p>
            <p class="tooltip-row">费用：{{ formatCost(d.cost) }}</p>
          </div>
        </n-tooltip>
      </div>
    </div>

    <n-flex class="bar-dates" justify="space-between">
      <n-text>{{ usageStore.dailyUsage[0]?.date.slice(5) }}</n-text>
      <n-text>{{ usageStore.dailyUsage.at(-1)?.date.slice(5) }}</n-text>
    </n-flex>

    <n-flex class="chart-legends">
      <LegendItem color="blue">输入</LegendItem>
      <LegendItem color="green">输出</LegendItem>
      <LegendItem color="cyan">缓存读取</LegendItem>
    </n-flex>
  </div>
</template>

<style scoped lang="less">
.bar-tooltip {
  font-size: 13px;

  .tooltip-date {
    font-size: inherit;
    font-weight: 600;
    margin-bottom: 4px;
  }
}

.bar-chart {
  .bar-chart-box {
    display: flex;
    gap: 2px;
    margin-bottom: 10px;

    .bar-col {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-flow: column;


      .bar-track {
        width: 100%;
        height: 140px;
        background-color: var(--bg-secondary);
        border-radius: 2px 2px 0 0;
        display: flex;
        align-items: flex-end;
        overflow: hidden;


        .bar-stack {
          height: var(--height);
          width: 100%;
          display: flex;
          flex-direction: column-reverse;
          justify-content: flex-start;
          overflow: hidden;
          transition: height 0.3s ease;

          .bar-segment {
            height: var(--height);

            &.output {
              background-color: #26a69a;
            }

            &.input {
              background-color: #5c6bc0;
            }

            &.cache {
              background-color: #f6ad55;
            }
          }
        }
      }
    }
  }

  .bar-dates {
    margin-bottom: 5px;
  }
}
</style>

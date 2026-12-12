<!--
每日用量
- 柱状图
- 表格
-->
<script setup lang="ts">
import { useUsageStore } from '@/store/modules/usage.ts'
import { formatTokens, formatCost } from '@/utils/format.ts'
import { cacheHitRate } from '../shared.ts'
import BarChart from './BarChart.vue'

const usageStore = useUsageStore()
</script>

<template>
  <n-card class="daily-trend" content-class="daily-main" title="每日用量" style="--n-padding-top: 15px; --n-padding-right: 15px; --n-padding-bottom: 15px; --n-padding-left: 15px;">
    <BarChart />

    <div class="trend-table">
      <n-table :bordered="false">
        <colgroup>
          <col width="150">
          <col width="150">
          <col width="150">
          <col width="150">
          <col width="150">
          <col width="120">
          <col width="100">
          <col width="120">
        </colgroup>
        <thead>
        <tr>
          <th>日期</th>
          <th>输入</th>
          <th>输出</th>
          <th>缓存读取</th>
          <th>缓存写入</th>
          <th>缓存命中率</th>
          <th>会话</th>
          <th>费用</th>
        </tr>
        </thead>
      </n-table>

      <div class="trend-body">
        <n-scrollbar>
          <n-table :bordered="false">
            <colgroup>
              <col width="150">
              <col width="150">
              <col width="150">
              <col width="150">
              <col width="150">
              <col width="120">
              <col width="100">
              <col width="120">
            </colgroup>
            <tbody>
            <tr v-for="d of [...usageStore.dailyUsage].reverse()" :key="d.date">
              <td>{{ d.date }}</td>
              <td>{{ formatTokens(d.input_tokens) }}</td>
              <td>{{ formatTokens(d.output_tokens) }}</td>
              <td>{{ formatTokens(d.cache_read_tokens) }}</td>
              <td>{{ formatTokens(d.cache_write_tokens) }}</td>
              <td>{{ cacheHitRate(d) }}</td>
              <td>{{ d.sessions }}</td>
              <td>{{ formatCost(d.cost) }}</td>
            </tr>
            </tbody>
          </n-table>
        </n-scrollbar>
      </div>
    </div>
  </n-card>
</template>

<style scoped lang="less">
.daily-trend {
  display: flex;
  flex-flow: column;
  min-height: 0;

  :deep(.daily-main) {
    display: flex;
    flex-flow: column;
    min-height: 0;

    .trend-table {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-flow: column;
      margin-top: 15px;

      .trend-body {
        flex: 1;
        overflow: auto;
      }
    }
  }
}
</style>

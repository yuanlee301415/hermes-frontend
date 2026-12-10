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
        <n-thead>
          <n-tr>
            <n-td>日期</n-td>
            <n-td>输入</n-td>
            <n-td>输出</n-td>
            <n-td>缓存读取</n-td>
            <n-td>缓存写入</n-td>
            <n-td>缓存命中率</n-td>
            <n-td>会话</n-td>
            <n-td>费用</n-td>
          </n-tr>
        </n-thead>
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
            <n-tbody>
              <n-tr v-for="d of [...usageStore.dailyUsage].reverse()" :key="d.date">
                <n-td>{{ d.date }}</n-td>
                <n-td>{{ formatTokens(d.input_tokens) }}</n-td>
                <n-td>{{ formatTokens(d.output_tokens) }}</n-td>
                <n-td>{{ formatTokens(d.cache_read_tokens) }}</n-td>
                <n-td>{{ formatTokens(d.cache_write_tokens) }}</n-td>
                <n-td>{{ cacheHitRate(d) }}</n-td>
                <n-td>{{ d.sessions }}</n-td>
                <n-td>{{ formatCost(d.cost) }}</n-td>
              </n-tr>
            </n-tbody>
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

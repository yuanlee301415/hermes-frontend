<!--
用量-统计卡片
-->
<script setup lang="ts">
import { formatCost, formatTokens } from '@/utils/format.ts'
import { useUsageStore } from '@/store/modules/usage.ts'

const usageStore = useUsageStore()
</script>

<template>
  <n-flex class="stat-cards">
    <n-card class="stat-card">
      <div class="stat-label">总 Token 数</div>
      <div class="stat-value">{{ formatTokens(usageStore.totalTokens) }}</div>
      <div class="stat-sub">{{ formatTokens(usageStore.totalInputTokens) }} 输入 / {{ usageStore.totalOutputTokens }} 输出</div>
    </n-card>

    <n-card class="stat-card">
      <div class="stat-label">总会话数</div>
      <div class="stat-value">{{ usageStore.totalSessions }}</div>
      <div class="stat-sub">日均 ~{{ usageStore.avgSessionsPerDay.toFixed(1) }}</div>
    </n-card>

    <n-card class="stat-card">
      <div class="stat-label">预估费用</div>
      <div class="stat-value">{{ formatCost(usageStore.estimatedCost) }}</div>
    </n-card>

    <n-card class="stat-card">
      <div class="stat-label">缓存命中率</div>
      <div class="stat-value">{{ usageStore.cacheHitRate !== null ? usageStore.cacheHitRate.toFixed(1) + '%' : '--' }}</div>
      <div class="stat-sub" v-if="usageStore.cacheHitRate !== null">{{ formatTokens(usageStore.totalCacheTokens) }}Token</div>
    </n-card>
  </n-flex>
</template>

<style scoped lang="less">
.stat-cards {
  .stat-card {
    flex: 1;

    .stat-label {
      font-size: 12px;
      color: var(--text-muted);
      margin-bottom: 6px;
    }

    .stat-value {
      font-size: 22px;
      font-weight: 600;
      color: var(--text-primary);
      line-height: 1.2;
    }

    .stat-sub {
      font-size: 11px;
      color: var(--text-muted);
      margin-top: 4px;
    }
  }
}

</style>

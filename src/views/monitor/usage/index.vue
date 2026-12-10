<!--
用量（@2026-12-10）
- 天数（切换按钮）
- 统计
- 模型分布
- 每日用量
-->
<script setup lang="ts">
import { Refresh } from '@vicons/ionicons5'
import { useProfilesStore } from '@/store/modules/profiles.ts'
import { useUsageStore } from '@/store/modules/usage.ts'
import ModelBreakdown from './modules/ModelBreakdown.vue'
import StatsCards from './modules/StatsCards.vue'
import DailyTrend from './modules/DailyTrend.vue'

defineOptions({ name: 'UsageView' })

const profilesStore = useProfilesStore()
const usageStore = useUsageStore()
// 最近N天
const selectedPeriod = ref(30)

getUsage()

// 获取用量
async function getUsage() {
  if (!profilesStore.activeProfileName || !profilesStore.profiles.length) {
    await profilesStore.fetchProfiles()
  }
  await usageStore.fetchUsage(selectedPeriod.value)
}
</script>

<template>
  <div class="usage-view h-full">
    <n-page-header class="page-header">
      <template #title>用量统计</template>
      <template #extra>
        <n-flex>
          <n-radio-group v-model:value="selectedPeriod" size="small" @update:value="getUsage()">
            <n-radio-button :value="7">7d</n-radio-button>
            <n-radio-button :value="30">30d</n-radio-button>
            <n-radio-button :value="90">90d</n-radio-button>
            <n-radio-button :value="365">365d</n-radio-button>
          </n-radio-group>
          <n-button size="small" :loading="usageStore.loading" @click="getUsage()">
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

    <div class="usage-main">
      <div v-if="usageStore.loading && !usageStore.hasData" class="usage-spin">
        <n-spin />
      </div>

      <n-empty v-if="!usageStore.hasData" />

      <template v-else>
        <StatsCards />

        <ModelBreakdown />

        <DailyTrend class="daily-trend"/>
      </template>
    </div>
  </div>
</template>

<style scoped lang="less">
.usage-view {
  display: flex;
  flex-flow: column;

  .usage-main {
    width: 100%;
    max-width: 960px;
    padding: 20px;
    margin: 0 auto;
    flex: 1;
    display: flex;
    flex-flow: column;
    gap: 20px;
    min-height: 0;
    position: relative;

    .usage-spin {
      position: absolute;
      z-index: 1;
      inset: 0;
      display: grid;
      place-content: center;
    }

    .daily-trend {
      flex: 1;
    }
  }
}
</style>

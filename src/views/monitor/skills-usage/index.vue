<!--
技能用量
- 趋势
- 统计
- 热门
-->
<script lang="ts">
import { type SkillUsageStats, type SkillUsageDailyRow, type SkillUsageRow, getSkillUsageStatsApi } from '@/api/skills.ts'
import { formatTime } from '@/utils/format.ts'

interface ChartSegment {
  key: string
  label: string
  count: number
  color: string
}

const MAX_VISIBLE_CHART_SKILLS = 6

const SKILL_PALETTE = [
  '#2f6eea',
  '#f26d3d',
  '#f49a5c',
  '#9aa7ff',
  '#8f2c8f',
  '#00c2d1'
]

const OTHER_SKILL_COLOR = '#5b6b84'

function segmentFlex(value: number): number {
  return Math.max(value, 0)
}

function totalSkillActions(skill: Pick<SkillUsageRow, 'view_count' | 'manage_count' | 'total_count'>): number {
  return skill.total_count || skill.view_count + skill.manage_count
}
</script>

<script setup lang="ts">
import { Refresh } from '@vicons/ionicons5'
import { useProfilesStore } from '@/store/modules/profiles.ts'
import LegendItem from '@/components/common/LegendItem.vue'

defineOptions({ name: 'SkillsUsageView' })

const profilesStore = useProfilesStore()
const selectedDays = ref(7)
const loading = ref(false)
const statsByPeriod = ref<Record<number, SkillUsageStats | undefined>>({})

const stats = computed(() => statsByPeriod.value[selectedDays.value] ?? null)
const hasData = computed(() => (stats.value?.summary.total_skill_actions ?? 0) > 0)
const maxDailyActions = computed(() => Math.max(...(stats.value?.by_day ?? []).map(day => day.total_count), 1))
const chartSkills = computed(() => (stats.value?.top_skills ?? []).slice(0, MAX_VISIBLE_CHART_SKILLS))
const chartSkillSet = computed(() => new Set(chartSkills.value.map(skill => skill.skill)))

let requestSeq = 0

getSkillsUsage()

// 获取技能用量
async function getSkillsUsage() {
  if (!profilesStore.activeProfileName || !profilesStore.profiles.length) {
    await profilesStore.fetchProfiles()
  }

  const seq = ++requestSeq
  loading.value = true
  try {
    const res = await getSkillUsageStatsApi(selectedDays.value)
    if (seq !== requestSeq) return
    statsByPeriod.value = {
      ...statsByPeriod.value,
      [selectedDays.value]: res
    }
  } catch (e) {
    console.error(e)
  } finally {
    if (seq === requestSeq) {
      loading.value = false
    }
  }
}

function colorForSkill(skillName: string): string {
  const index = chartSkills.value.findIndex(skill => skill.skill === skillName)
  return index >= 0 ? SKILL_PALETTE[index % SKILL_PALETTE.length] : OTHER_SKILL_COLOR
}

function otherSkillsLabel(): string {
  const hiddenCount = Math.max((stats.value?.top_skills.length ?? 0) - MAX_VISIBLE_CHART_SKILLS, 0)
  return '其他技能' + (hiddenCount > 0 ? `(+${hiddenCount})` : '')
}

function chartSegments(day: SkillUsageDailyRow): ChartSegment[] {
  const daySkills = day.skills ?? []
  const bySkill = new Map(daySkills.map(skill => [skill.skill, totalSkillActions(skill)]))
  const segments: ChartSegment[] = chartSkills.value
    .map(skill => ({
      key: skill.skill,
      label: skill.skill,
      count: bySkill.get(skill.skill) ?? 0,
      color: colorForSkill(skill.skill)
    }))
    .filter(segment => segment.count > 0)

  const otherTotal = daySkills
    .filter(skill => !chartSkillSet.value.has(skill.skill))
    .reduce((sum, skill) => sum + totalSkillActions(skill), 0)

  if (otherTotal > 0) {
    segments.push({
      key: 'other-skills',
      label: otherSkillsLabel(),
      count: otherTotal,
      color: OTHER_SKILL_COLOR
    })
  }

  return segments
}

function dailyBarHeight(total: number): string {
  return `${Math.max(2, (total / maxDailyActions.value) * 100)}%`
}
</script>

<template>
  <div class="skills-usage-view h-full">
    <n-page-header class="page-header">
      <template #title>
        <n-flex align="center">
          <b>技能用量</b>
          <n-text class="sub-title">跟踪 Hermes 会话中的技能加载和编辑</n-text>
        </n-flex>
      </template>
      <template #extra>
        <n-flex>
          <n-radio-group v-model:value="selectedDays" size="small" @update:value="getSkillsUsage()">
            <n-radio-button :value="7">7d</n-radio-button>
            <n-radio-button :value="30">30d</n-radio-button>
            <n-radio-button :value="90">90d</n-radio-button>
            <n-radio-button :value="365">365d</n-radio-button>
          </n-radio-group>
          <n-button size="small" :loading="loading" @click="getSkillsUsage()">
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

    <div class="skills-main">
      <div v-if="loading && !stats" class="skills-spin">
        <n-spin />
      </div>

      <template v-if="stats">
        <div class="overview-grid">
          <n-card class="chart-panel">
            <template #header>趋势</template>
            <template #header-extra>最近 {{ stats.period_days }} 天</template>

            <n-empty v-if="!hasData" />

            <template v-else>
              <div class="skills-bar-chart">
                <div v-for="(day) of stats.by_day" :key="day.date" class="skill-bar-col">
                  <n-tooltip style="width: 300px;" placement="bottom">
                    <template #trigger>
                      <div class="skill-bar-track">
                        <div class="skill-bar-fill" :style="`--height: ${dailyBarHeight(day.total_count)}`">
                          <div
                            v-for="segment of chartSegments(day)"
                            :key="segment.key"
                            :data-skill="segment.key"
                            :style="`--seg-flex: ${segmentFlex(segment.count)};--seg-background: ${segment.color}`"
                            class="skill-bar-segment"
                          ></div>
                        </div>
                      </div>
                    </template>

                    <div class="skills-tooltip">
                      <n-h6 class="tooltip-date">{{ day.date }}</n-h6>
                      <div v-for="segment of chartSegments(day)" :key="segment.key" class="tooltip-row">
                        <LegendItem :color="segment.color">
                          <span>{{ segment.label }}</span>
                          <strong>{{ segment.count }}</strong>
                        </LegendItem>
                      </div>

                      <n-flex class="tooltip-row total" justify="space-between">
                        <span>操作</span>
                        <strong>{{ day.total_count }}</strong>
                      </n-flex>
                    </div>
                  </n-tooltip>
                </div>
              </div>

              <n-flex class="bar-dates" justify="space-between">
                <span>{{ stats.by_day[0]?.date.slice(5) }}</span>
                <span>{{ stats.by_day.at(-1)?.date.slice(5) }}</span>
              </n-flex>
            </template>

          </n-card>

          <div class="summery-panel">
            <n-card class="primary" style="--n-title-font-size: 14px;--n-title-font-weight: 300;--n-padding-top: 12px; --n-padding-right: 14px; --n-padding-bottom: 12px; --n-padding-left: 14px;">
              <n-statistic label="操作">
                <strong>{{ stats.summary.total_skill_actions }}</strong>
              </n-statistic>
            </n-card>

            <n-card style="--n-title-font-size: 14px;--n-title-font-weight: 300;--n-padding-top: 12px; --n-padding-right: 14px; --n-padding-bottom: 12px; --n-padding-left: 14px;">
              <n-statistic label="加载">
                <strong>{{ stats.summary.total_skill_loads }}</strong>
              </n-statistic>
            </n-card>

            <n-card style="--n-title-font-size: 14px;--n-title-font-weight: 300;--n-padding-top: 12px; --n-padding-right: 14px; --n-padding-bottom: 12px; --n-padding-left: 14px;">
              <n-statistic label="编辑">
                <strong>{{ stats.summary.total_skill_edits }}</strong>
              </n-statistic>
            </n-card>

            <n-card style="--n-title-font-size: 14px;--n-title-font-weight: 300;--n-padding-top: 12px; --n-padding-right: 14px; --n-padding-bottom: 12px; --n-padding-left: 14px;">
              <n-statistic label="技能数">
                <strong>{{ stats.summary.distinct_skills_used }}</strong>
              </n-statistic>
            </n-card>
          </div>
        </div>

        <n-card class="hot-panel">
          <template #header>热门</template>
          <template #header-extra>最近 {{ stats.period_days }} 天</template>

          <n-table class="hot-table" :bordered="false">
            <colgroup>
              <col />
              <col width="100" />
              <col width="100" />
              <col width="300" />
              <col width="180" />
            </colgroup>
            <thead>
            <tr>
              <th>技能</th>
              <th>加载</th>
              <th>编辑</th>
              <th>占比</th>
              <th>最近</th>
            </tr>
            </thead>
            <tbody>
            <tr v-for="skill of stats.top_skills" :key="skill.skill">
              <td>
                <LegendItem :color="colorForSkill(skill.skill)">{{ skill.skill }}</LegendItem>
              </td>
              <td>
                {{ skill.view_count }}
              </td>
              <td>
                {{ skill.manage_count }}
              </td>
              <td>
                <n-progress :percentage="Number(skill.percentage.toFixed(1))" :color="colorForSkill(skill.skill)" style="--n-font-size: 12px;" />
              </td>
              <td>
                {{ formatTime(skill.last_used_at! * 1000) }}
              </td>
            </tr>
            </tbody>
          </n-table>
        </n-card>

      </template>
    </div>
  </div>
</template>

<style scoped lang="less">
.skills-tooltip {
  .tooltip-date {
    margin: 0 0 6px;
    font-size: 12px;
  }

  .tooltip-row {
    :deep(.legend-item) {
      strong {
        color: var(--text-primary);
        margin-left: auto;
      }
    }

    &.total {
      margin-top: 4px;
      padding-top: 4px;
      border-top: 1px solid var(--border-color);

      strong {
        color: var(--text-primary);
      }
    }
  }
}

.skills-usage-view {
  display: flex;
  flex-flow: column;

  .sub-title {
    font-size: 12px;
    font-weight: normal;
  }

  .skills-main {
    flex: 1;
    display: flex;
    flex-flow: column;
    gap: 20px;
    padding: 20px;
    max-width: 1120px;
    width: 100%;
    margin: 0 auto;
    overflow-y: auto;
    position: relative;

    .skills-spin {
      position: absolute;
      z-index: 1;
      inset: 0;
      display: grid;
      place-content: center;
    }

    .overview-grid {
      display: grid;
      grid-template-columns: minmax(0, 1.7fr) minmax(260px, 0.9fr);
      gap: 16px;

      .chart-panel {

        .skills-bar-chart {
          display: flex;
          gap: 3px;
          min-height: 180px;
          align-items: flex-end;

          .skill-bar-col {
            flex: 1;
            min-width: 3px;

            .skill-bar-track {
              height: 180px;
              display: flex;
              align-items: flex-end;
              background-color: var(--bg-card);
              border-radius: 3px 3px 0 0;
              overflow: hidden;

              .skill-bar-fill {
                height: var(--height);
                width: 100%;
                min-height: 2px;
                display: flex;
                flex-direction: column-reverse;
                border-radius: 3px 3px 0 0;
                overflow: hidden;
                transition: height 0.2s ease;

                .skill-bar-segment {
                  flex: var(--seg-flex);
                  background-color: var(--seg-background);
                  min-height: 1px;
                }
              }
            }
          }
        }

        .bar-dates {
          margin-top: 8px;
        }
      }

      .summery-panel {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;

        .primary {
          grid-column: span 2;
        }

        strong {
          color: var(--text-primary);
        }
      }
    }

    .hot-panel {
      .hot-table {
        tbody {
          tr:hover {
            td {
              background-color: var(--bg-card-hover);
            }
          }
        }
      }
    }
  }

}
</style>

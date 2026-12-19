<!--
用户配置详情-卡片
-->
<script setup lang="ts">
import type { Profile } from '@/models/Profile.ts'
import type { HermesProfileDetail } from '@/api/profiles.ts'
import { DEFAULT_PROFILE_NAME } from '@/constants/hardcoded.ts'
import { useProfilesStore } from '@/store/modules/profiles.ts'

const props = defineProps<{
  profile: Profile
}>()

const profilesStore = useProfilesStore()

// 展开
const expanded = ref(false)
// 加载详情中
const detailLoading = ref(false)
// 切换中
const switching = ref(false)
// 导出中
const exporting = ref(false)
// 删除中
const deleting = ref(false)
// 详情
const detail = ref<HermesProfileDetail | null>(null)
// 默认用户配置
const isDefault = computed(() => props.profile.name === DEFAULT_PROFILE_NAME)

// 展开/收起 配置详情
async function toggleDetail() {
  if (expanded.value) {
    expanded.value = false
    return
  }
  expanded.value = true
  detailLoading.value = true
  try {
    detail.value = await profilesStore.fetchProfileDetail(props.profile.name)
  } catch (e) {
    console.error(e)
  } finally {
    detailLoading.value = false
  }
}

// 切换：用户配置
function handleSwitch() {
  const dialog = window.$dialog?.warning({
    title: '切换 Hermes Profile',
    content: `将执行 \`hermes profile use ${props.profile.name}\` 并切换 Hermes CLI 的 active profile，是否继续？`,
    negativeText: '取消',
    positiveText: '切换',
    onPositiveClick: async () => {
      switching.value = true
      dialog!.loading = switching.value
      try {
        const ok = await profilesStore.switchProfile(props.profile.name)
        if (ok) {
          window.$message?.success(`Hermes active profile 已切换为 "${props.profile.name}"，即将刷新页面！`)
          setTimeout(() => {
            window.location.reload()
          }, 1000)
        }
      } catch (e) {
        console.error(e)
        window.$message?.error('切换用户配置失败')
      } finally {
        switching.value = false
        dialog!.loading = switching.value
      }
    }
  })
}

// 导出：用户配置
async function handleExport() {
  exporting.value = true
  try {
    await profilesStore.exportProfile(props.profile.name)
    window.$message?.success('导出用户配置成功')
  } catch (e) {
    console.error(e)
    window.$message?.error('导出用户配置失败')
  } finally {
    exporting.value = false
  }
}

// 删除：用户配置
function handleDelete() {
  window.$dialog?.warning({
    title: '删除',
    content: `确定删除 \`${props.profile.name}\` 吗？`,
    negativeText: '取消',
    positiveText: '删除',
    onPositiveClick: async () => {
      switching.value = true
      try {
        const ok = await profilesStore.deleteProfile(props.profile.name)
        if (!ok) {
          throw ok
        }
        window.$message?.success(`删除成功`)
      } catch (e) {
        console.error(e)
        window.$message?.error('导出用户配置失败')
      } finally {
        switching.value = false
      }
    }
  })
}
</script>

<template>
  <n-card
    class="profile-card"
    :class="{active: profile.active}"
    style="--n-padding-top: 15px; --n-padding-right: 15px; --n-padding-bottom: 15px; --n-padding-left: 15px;"
  >
    <n-flex vertical>
      <n-flex>
        <ProfileAvatar :name="profile.name" :avatar="profile.avatar" :size="28" />
        <n-h6 style="margin: 0;">{{ profile.name }}</n-h6>
        <n-tag v-if="profile.active" type="success" style="margin-left: auto;">活跃</n-tag>
      </n-flex>
      <n-flex justify="space-between">
        <n-text>模型</n-text>
        <n-text :depth="1">{{ profile.model }}</n-text>
      </n-flex>

      <n-flex class="card-detail-toggle" align="center" :size="4" @click="toggleDetail">
        <svg
          width="14" height="14" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
          class="toggle-icon"
          :class="{ expanded }"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
        <span class="toggle-text">{{ expanded ? '收起' : '展开' }}</span>
      </n-flex>

      <n-flex v-if="expanded" class="card-detail" vertical>
        <n-spin :show="detailLoading" size="small">
          <template v-if="detail">
            <n-flex justify="space-between">
              <n-text>Provider</n-text>
              <n-text :depth="1">{{ detail.provider }}</n-text>
            </n-flex>

            <n-flex justify="space-between">
              <n-text>路径</n-text>
              <n-text :depth="1">{{ detail.path }}</n-text>
            </n-flex>

            <n-flex justify="space-between">
              <n-text>技能</n-text>
              <n-text :depth="1">{{ detail.skills }}</n-text>
            </n-flex>

            <n-flex justify="space-between">
              <n-text>有 .env</n-text>
              <n-text :depth="1">{{ detail.hasEnv ? '是' : '否' }}</n-text>
            </n-flex>

            <n-flex justify="space-between">
              <n-text>有 soul.md</n-text>
              <n-text :depth="1">{{ detail.hasSoulMd ? '是' : '否' }}</n-text>
            </n-flex>
          </template>
        </n-spin>
      </n-flex>

      <n-flex>
        <n-button :disabled="profile.active" :loading="switching" size="small" quaternary @click="handleSwitch()">切换 Hermes Profile</n-button>
        <n-button :disabled="isDefault || profile.active" :loading="deleting" size="small" quaternary type="error" @click="handleDelete()">删除</n-button>
        <n-button :loading="exporting" size="small" quaternary @click="handleExport()">导出</n-button>
      </n-flex>
    </n-flex>
  </n-card>
</template>

<style scoped lang="less">
.profile-card {
  transition: boder-color 9s ease;

  &.active {
    border-color: rgba(var(--success-rgb), 0.4);
  }

  .card-detail-toggle {
    cursor: pointer;
    user-select: none;

    &:hover {
      color: var(--text-secondary);
    }

    .toggle-icon {
      transition: transform 0.2s;

      &.expanded {
        transform: rotate(180deg);
      }
    }

    .card-detail {
      padding: 8px 0;
      border-top: 1px solid var(--border-light);
    }

  }
}
</style>

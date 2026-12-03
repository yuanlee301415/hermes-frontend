<!--
提供商-卡片
-->
<script setup lang="ts">
import type { AvailableModelGroup } from '@/api/system.ts'
import { useModelsStore } from '@/store/modules/models.ts'
import { useAppStore } from '@/store/modules/app.ts'

const props = defineProps<{
  provider: AvailableModelGroup
}>()

const modelsStore = useModelsStore()
const appStore = useAppStore()

const isDefaultProvider = computed(() => props.provider.provider === modelsStore.defaultProvider)
const visibilityRule = computed(() => appStore.getProviderVisibility(props.provider.provider))
const isFiltered = computed(() => visibilityRule.value.mode === 'include')
const sourceProvider = computed(() => modelsStore.allProviders.find(g => g.provider === props.provider.provider))
const allModels = computed(() => props.provider.available_models?.length ? props.provider.available_models : (sourceProvider.value?.models.length ? sourceProvider.value?.models : props.provider.models))
const visibleCountLabel = computed(() => `${props.provider.models.length}/${allModels.value?.length}`)

function modelDisplayName(model: string) {
  return appStore.displayModelName(model, props.provider.provider)
}

function isDefaultModel(model: string) {
  return isDefaultProvider.value && modelsStore.defaultModel === model
}

function modelAlias(model: string) {
  return appStore.getModelAlias(model, props.provider.provider)
}
</script>

<template>
  <n-card
    hoverable
    class="provider-card"
    style="--n-title-font-size: 15px; --n-padding-top: 16px; --n-padding-right: 16px; --n-padding-bottom: 12px; --n-padding-left: 16px;"
  >
    <template #header>
      {{ provider.label }}
    </template>
    <template #header-extra>
      <n-tag v-if="isDefaultProvider" :bordered="false" size="small" round type="warning">当前默认</n-tag>
      <n-tag :bordered="false" size="small" round>内置</n-tag>
    </template>

    <div class="provider-body">
      <n-flex justify="space-between">
        <n-text :depth="2">Provider</n-text>
        <n-text>{{ provider.provider }}</n-text>
      </n-flex>

      <n-flex justify="space-between">
        <n-text :depth="2">Base URL</n-text>
        <n-text>{{ provider.base_url }}</n-text>
      </n-flex>

      <n-flex justify="space-between">
        <n-text :depth="2">模型列表</n-text>
        <n-text>{{ isFiltered ? visibleCountLabel : provider.models.length }} 个模型</n-text>
      </n-flex>

      <n-flex class="models-list">
        <n-button
          v-for="model of provider.models"
          :key="model"
          :type="isDefaultModel(model) ? 'warning': undefined"
          size="small"
        >
          {{ modelDisplayName(model) }}
          <n-text v-if="modelAlias(model)" :depth="3" style="padding-left: 0.5rem;">{{ model }}</n-text>
        </n-button>
      </n-flex>

      <n-flex>
        <n-button size="small" quaternary>显示名</n-button>
        <n-button size="small" quaternary>管理可见模型</n-button>
        <n-button size="small" quaternary type="error">删除</n-button>
      </n-flex>
    </div>
  </n-card>
</template>

<style scoped lang="less">
.provider-card {
  .provider-body {
    display: flex;
    flex-flow: column;
    gap: 6px;

    .models-list {
      align-content: flex-start;
      height: 100px;
      overflow-y: auto;
    }
  }
}
</style>

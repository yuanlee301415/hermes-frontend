<!--
提供商面板
-->
<script setup lang="ts">
import { useModelsStore } from '@/store/modules/models.ts'
import ProviderCard from './ProviderCard.vue'

const modelsStore = useModelsStore()
</script>

<template>
  <div class="providers-panel">
    <n-empty v-if="!modelsStore.providers.length" />
    <div v-else class="providers-grid">
      <ProviderCard v-for="group of modelsStore.providers" :key="group.provider" :provider="group" />
    </div>
  </div>
</template>

<style scoped lang="less">
.providers-panel {
  .providers-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 420px), 1fr));
    gap: 14px;
  }
}
</style>

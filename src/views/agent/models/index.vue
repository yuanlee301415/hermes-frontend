<!--
模型（@2026-12-03）
-->
<script setup lang="ts">
import { Refresh } from '@vicons/ionicons5'
import { Plus } from '@vicons/tabler'
import { checkCopilotTokenApi } from '@/api/copilot-auth.ts'
import { useProfilesStore } from '@/store/modules/profiles.ts'
import { useModelsStore} from '@/store/modules/models.ts'
import AuxiliaryModels from './modules/AuxiliaryModels.vue'
import ProvidersPanel from './modules/ProvidersPanel.vue'

defineOptions({ name: 'ModelsView'})

const profilesStore = useProfilesStore()
const modelsStore = useModelsStore()

loadProviders()

// 加载提可用模型列表
async function loadProviders() {
  if (!profilesStore.activeProfileName || !profilesStore.profiles.length) {
    await profilesStore.fetchProfiles()
  }
  try {
    await checkCopilotTokenApi()
    await modelsStore.fetchModels()
  } catch (e) {
    console.error(e)
  }
}

// 刷新模型缓存
async function handleRefreshModelCache() {
  try {
    await modelsStore.refreshModelCache()
    window.$message?.success('模型缓存已刷新')
  } catch (e) {
    console.error(e)
    window.$message?.error('刷新模型缓存失败')
  }
}
</script>

<template>
  <div class="models-view h-full">
    <n-page-header class="page-header">
      <template #title>模型</template>
      <template #extra>
        <n-flex>

          <n-button size="small" :disabled="modelsStore.refreshingModelCache" @click="handleRefreshModelCache">
            <template #icon>
              <n-icon>
                <Refresh />
              </n-icon>
            </template>
            刷新模型缓存
          </n-button>

          <n-button type="primary" size="small">
            <template #icon>
              <n-icon>
                <Plus />
              </n-icon>
            </template>
            添加 Provider
          </n-button>
        </n-flex>
      </template>
    </n-page-header>

    <div class="models-main">
      <div v-if="modelsStore.loading && !modelsStore.providers.length" class="models-spin">
        <n-spin/>
      </div>
      <AuxiliaryModels/>
      <ProvidersPanel/>
    </div>
  </div>
</template>

<style scoped lang="less">
.models-view {
  display: flex;
  flex-flow: column;

  .models-main {
    flex: 1;
    padding: 20px;
    overflow-y: auto;
    position: relative;

    .models-spin {
      display: grid;
      place-content: center;
      position: absolute;
      z-index: 1;
      inset: 0;
    }
  }
}
</style>

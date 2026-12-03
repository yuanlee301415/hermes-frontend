/*
* 模型（提供商） Store
* */
import { defineStore } from 'pinia'
import { useProfilesStore } from '@/store/modules/profiles.ts'
import { hasApiKey } from '@/api/client.ts'
import { type AvailableModelGroup, getAvailableModelsForProfileApi, refreshProviderModelCacheApi } from '@/api/system.ts'
import { DEFAULT_PROFILE_NAME } from '@/constants/hardcoded.ts'
import { useAppStore } from '@/store/modules/app.ts'

export const useModelsStore = defineStore('modelsStore', () => {
  const profilesStore = useProfilesStore()
  // 已添加的提供商
  const providers = ref<AvailableModelGroup[]>([])
  // 全部提供商
  const allProviders = ref<AvailableModelGroup[]>([])
  // 默认模型
  const defaultModel = ref('')
  // 默认提供商
  const defaultProvider = ref('')
  const loading = ref(false)
  const refreshingModelCache = ref(false)

  // 获取可用模型列表
  async function fetchModels() {
    if (!hasApiKey()) return
    loading.value = true
    try {
      const profile = profilesStore.activeProfileName || DEFAULT_PROFILE_NAME
      const res = await getAvailableModelsForProfileApi(profile)
      providers.value = res.groups
      allProviders.value = res.allProviders
      defaultModel.value = res.default
      defaultProvider.value = res.default_provider ?? ''
    } catch (e) {
      console.error(e)
    } finally {
      loading.value = false
    }
  }

  // 刷新模型缓存
  async function refreshModelCache() {
    if (!hasApiKey()) return
    refreshingModelCache.value = true
    try {
      await refreshProviderModelCacheApi()
      await fetchModels()
      await useAppStore().reloadModels()
    } catch (e) {
      console.error(e)
    } finally {
      refreshingModelCache.value = false
    }
  }

  return {
    loading,
    providers,
    defaultModel,
    defaultProvider,
    allProviders,
    refreshingModelCache,

    fetchModels,
    refreshModelCache
  }
})

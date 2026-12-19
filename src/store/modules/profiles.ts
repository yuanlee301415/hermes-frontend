import { defineStore } from 'pinia'
import { Profile, ProfileAvatar } from '@/models/Profile.ts'
import { ACTIVE_PROFILE_NAME_KEY } from '@/constants/storage-keys.ts'
import {
  type HermesProfileDetail,
  getProfilesApi, updateProfileAvatarApi, deleteProfileAvatar, switchHermesProfile, getProfileDetailApi, exportProfileApi, deleteProfileApi,
  importProfileApi, createProfileApi
} from '@/api/profiles.ts'
import { setItemBestEffort } from '@/utils/storage.ts'

export const useProfilesStore = defineStore('profilesStore', () => {
  const profiles = ref<Profile[]>([])
  const activeProfileName = ref<string | undefined>(localStorage.getItem(ACTIVE_PROFILE_NAME_KEY) ?? undefined)
  const activeProfile = ref<Profile | null>(null)
  const loading = ref(false)
  const detailMap = ref<Record<string, HermesProfileDetail>>({})

  // 获取用户配置列表
  async function fetchProfiles() {
    loading.value = true
    try {
      const storedName = activeProfileName.value || localStorage.getItem(ACTIVE_PROFILE_NAME_KEY)
      let selected: Profile | null = null

      profiles.value = await getProfilesApi()
      selected = profiles.value.find(_ => _.name === storedName) ?? null

      if (!selected && profiles.value.length > 0) {
        selected = profiles.value[0]
        activeProfileName.value = selected.name
        localStorage.setItem(ACTIVE_PROFILE_NAME_KEY, selected.name)
      }

      activeProfile.value = selected
      profiles.value = profiles.value.map(_ => ({
        ..._,
        active: !!selected && _.name === selected.name
      }))

      if (!selected) {
        activeProfileName.value = undefined
        localStorage.removeItem(ACTIVE_PROFILE_NAME_KEY)
      }
    } catch (e) {
      console.error('[fetchProfiles]::\n', e)
    } finally {
      loading.value = false
    }
  }

  // 更新用户头像
  async function updateAvatar(name: Profile['name'], avatar: ProfileAvatar) {
    const res = await updateProfileAvatarApi(name, avatar)
    profiles.value = profiles.value.map(profile => profile.name === name ? {...profile, avatar: res} : profile)
    if (detailMap.value[name]) {
      detailMap.value[name] = { ...detailMap.value[name], avatar: res }
    }
    if (activeProfile.value?.name === name) {
      activeProfile.value = { ...activeProfile.value, avatar: res }
    }
    return res
  }

  // 删除用户头像
  async function deleteAvatar(name: Profile['name']) {
    await deleteProfileAvatar(name)
    profiles.value = profiles.value.map(profile => profile.name === name ? {...profile, avatar: undefined} : profile)
    if (detailMap.value[name]) {
      detailMap.value[name] = { ...detailMap.value[name], avatar: undefined }
    }
    if (activeProfile.value?.name === name) {
      activeProfile.value = { ...activeProfile.value, avatar: undefined }
    }
  }

  // 切换前端配置
  async function switchProfile(name: Profile['name']) {
    try {
      const ok = await switchHermesProfile(name)
      setItemBestEffort(ACTIVE_PROFILE_NAME_KEY, name)
      return ok
    } catch (e) {
      console.error(e)
    }
  }

  // 获取：用户配置详情
  async function fetchProfileDetail(name: string) {
    if (detailMap.value[name]) {
      return detailMap.value[name]
    }

    try {
      const detail = await getProfileDetailApi(name)
      detailMap.value[name] = detail
      return detail
    } catch {
      return null
    }
  }

  // 导出：用户配置
  async function exportProfile(name: string) {
    return exportProfileApi(name)
  }

  // 删除：用户配置
  async function deleteProfile(name: string) {
    const ok = await deleteProfileApi(name)
    if (ok) {
      delete detailMap.value[name]
      await fetchProfiles()
    }
    return ok
  }

  // 导入：用户配置
  async function importProfile(file: File) {
    const ok = await importProfileApi(file)
    if (ok) await fetchProfiles()
    return ok
  }

  // 创建：用户配置
  async function createProfile(name: string, clone?: boolean) {
    const res = await createProfileApi(name, clone)
    if (res.success) await fetchProfiles()
    return res
  }

  return {
    profiles,
    activeProfile,
    activeProfileName,
    loading,

    fetchProfiles,
    updateAvatar,
    deleteAvatar,
    switchProfile,
    fetchProfileDetail,
    exportProfile,
    deleteProfile,
    importProfile,
    createProfile
  }
})

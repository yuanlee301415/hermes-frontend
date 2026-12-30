import type { Session } from '@/models/Session.ts'

import { defineStore } from 'pinia'
import { useProfilesStore } from '@/store/modules/profiles.ts'
import { DEFAULT_PROFILE_NAME } from '@/constants/hardcoded.ts'
import { PIN_KEY_PREFIX, HUMAN_ONLY_KEY_PREFIX } from '@/constants/storage-keys.ts'
import { loadJson, saveJson} from '@/utils/storage.ts'
import { sameIds } from '@/store/shared'

function pinKeys(profileName: string) {
  return `${PIN_KEY_PREFIX}${profileName}`
}

function humanOnlyKey(profileName: string): string {
  return `${HUMAN_ONLY_KEY_PREFIX}${profileName}`
}

export const useSessionPrefsStore = defineStore('sessionPrefsStore', () => {
  const profileStore = useProfilesStore()
  const profileName = ref(profileStore.activeProfileName ?? DEFAULT_PROFILE_NAME)
  const pinnedIds = ref<string[]>(loadJson<string[]>(pinKeys(profileName.value), []))
  const humanOnly = ref<boolean>(loadJson<boolean>(humanOnlyKey(profileName.value), true))

  /**
   * 是否已置顶
   * @param sid
   */
  function isPinned(sid: Session['id']): boolean {
    return pinnedIds.value.includes(sid)
  }

  /**
   * 本地存储已置顶的会话 ID
   */
  function persistPins() {
    saveJson(pinKeys(profileName.value), pinnedIds.value)
  }

  /**
   * 置顶/取消置顶
   * @param sid 会话 ID
   */
  function togglePinned(sid: Session['id']) {
    if (isPinned(sid)) {
      pinnedIds.value = pinnedIds.value.filter(id => id !== sid)
    } else {
      pinnedIds.value = [...pinnedIds.value, sid]
    }
    persistPins()
  }

  function removePinneds(sids: Session['id'][]) {
    pinnedIds.value = pinnedIds.value.filter(pid => !sids.includes(pid))
    persistPins()
    return true
  }

  /**
   * 清理不存在的置顶会话记录
   * @param existingIds 会话 ID 数组
   */
  function pruneMissingSessions(existingIds: Session['id'][]) {
    const nextPinnedIds = pinnedIds.value.filter(id => existingIds.includes(id))
    if (sameIds(nextPinnedIds, pinnedIds.value)) return false
    pinnedIds.value = nextPinnedIds
    persistPins()
    return true
  }

  function persistHumanOnly() {
    saveJson(humanOnlyKey(profileName.value), humanOnly.value)
  }

  function setHumanOnly(value: boolean) {
    if (humanOnly.value === value) return
    humanOnly.value = value
    persistHumanOnly()
  }

  return {
    isPinned,
    togglePinned,
    removePinneds,
    pruneMissingSessions,
    humanOnly,
    setHumanOnly
  }
})

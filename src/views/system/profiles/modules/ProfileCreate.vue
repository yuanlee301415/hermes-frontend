<!--
创建-用户配置
-->
<script lang="ts">
export interface CreateProfileExpose {
  createProfile(): Promise<void>;
  loading: boolean;
}

const NAME_PLACEHOLDER = '仅限小写字母、数字、连字符'
</script>

<script setup lang="ts">
import { useProfilesStore } from '@/store/modules/profiles.ts'

const profilesStore = useProfilesStore()
const loading = ref(false)
// 表单数据
const createForm = reactive<{
  name: string;
  clone: boolean
}>({
  // 配置名称
  name: '',
  // 是否：从当前配置克隆
  clone: false
})

// 创建：用户配置
async function createProfile() {
  const name = createForm.name.trim()
  if (!name) {
    window.$message?.warning(NAME_PLACEHOLDER)
    return false
  }
  if (!/^[a-z0-9_-]+$/.test(name)) {
    window.$message?.warning('配置名称只能包含小写字母、数字、下划线和连字符')
    return false
  }

  loading.value = true
  try {
    const res = await profilesStore.createProfile(name.trim(), createForm.clone)
    if (!res.success) {
      throw res.error
    }

    const stripped = res.strippedCredentials ?? []
    const disabled = res.disabledPlatforms ?? []
    const cfgStripped = res.strippedConfigCredentials ?? []
    if (createForm.clone && (stripped.length > 0 || disabled.length > 0 || cfgStripped.length > 0)) {
      const parts: string[] = []
      if (stripped.length > 0) parts.push(`已清理 ${stripped.length} 项独占凭据：${stripped.join(', ')}`)
      if (disabled.length > 0) parts.push(`已禁用 ${disabled.length} 个平台：${disabled.join(', ')}`)

      if (cfgStripped.length > 0) parts.push(`已清理 config.yaml 中 ${cfgStripped.length} 项内嵌凭据：${cfgStripped.join(', ')}`)
      window.$message?.info(`配置 "${name}" 已创建\n${parts.join('\n')}`, { duration: 10000 })
    } else {
      window.$message?.success(`配置 "${name}" 已创建}`)
    }
    return true
  } catch (e) {
    console.error(e)
    window.$message?.error((e as Error).message || '创建失败')
    return false
  } finally {
    loading.value = false
  }
}

defineExpose({
  createProfile,
  loading
})

</script>

<template>
  <n-form :model="createForm">
    <n-form-item label="配置名称" required>
      <n-input v-model:value="createForm.name" :placeholder="NAME_PLACEHOLDER" />
    </n-form-item>
    <n-form-item label="从当前配置克隆">
      <n-switch v-model:value="createForm.clone" />
    </n-form-item>
  </n-form>
</template>

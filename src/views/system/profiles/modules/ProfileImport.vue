<!--
导入-用户配置
-->
<script setup lang="ts">
import type { UploadFileInfo } from 'naive-ui'
import { useProfilesStore } from '@/store/modules/profiles.ts'

export interface ImportProfileExpose {
  importProfile(): Promise<void>;

  uploading: boolean;
  disabled: boolean
}

// 支持的文件后缀
const ACCEPT_TYPES = [
  '.tar.gz',
  '.tgz',
  '.gz',
  '.zip'
]

const profilesStore = useProfilesStore()
const fileList = ref<UploadFileInfo[]>([])
const uploading = ref(false)
const disabled = computed(() => !fileList.value.length)

function beforeUpload({ file }: { file: UploadFileInfo }) {
  const name = file.name?.toLowerCase() || ''
  const valid = ACCEPT_TYPES.some(ext => name.endsWith(ext))
  if (!valid) {
    window.$message?.warning(`仅支持 ${ACCEPT_TYPES.join()} 包`)
    return false
  }
  return true
}

// 导入：用户配置
async function importProfile() {
  if (!fileList.value.length) {
    window.$message?.warning('请选择归档文件')
    return false
  }

  const file = fileList.value[0].file
  if (!file) {
    window.$message?.warning('未选择归档文件')
    return false
  }

  uploading.value = true

  try {
    const ok = await profilesStore.importProfile(file)
    if (!ok) {
      throw new Error('导入失败')
    }
    window.$message?.success('导入成功')
    return true
  } catch (e) {
    console.error(e)
    window.$message?.error((e as Error).message || '导入失败')
    return false
  } finally {
    uploading.value = false
  }
}

defineExpose({
  importProfile,
  uploading,
  disabled
})

</script>

<template>
  <n-upload
    v-model:file-list="fileList"
    :max="1"
    :accept="ACCEPT_TYPES.join()"
    :disabled="uploading"
    @before-upload="beforeUpload"
  >
    <n-button>选择归档文件</n-button>
  </n-upload>
</template>

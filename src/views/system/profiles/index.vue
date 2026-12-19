<!--
用户（@2026-12-19）
-->
<script setup lang="ts">
import { Plus, Upload } from '@vicons/tabler'
import { useProfilesStore } from '@/store/modules/profiles.ts'
import ProfileCard from './modules/ProfileCard.vue'
import ProfileImport, { type ImportProfileExpose } from './modules/ProfileImport.vue'
import ProfileCreate, { type CreateProfileExpose } from './modules/ProfileCreate.vue'

defineOptions({ name: 'ProfilesView' })

const profilesStore = useProfilesStore()
const importModalVisible = ref(false)
const createModalVisible = ref(false)
const profileImportRef = useTemplateRef<ImportProfileExpose>('profileImportRef')
const profileCreateRef = useTemplateRef<CreateProfileExpose>('profileCreateRef')

// 导入：用户配置
async function handleImport() {
  return profileImportRef.value?.importProfile()
}

// 创建：用户配置
async function handleCreate() {
  return profileCreateRef.value?.createProfile()
}

</script>

<template>
  <div class="profiles-view h-full">
    <n-page-header class="page-header">
      <template #title>用户</template>
      <template #extra>
        <n-flex align="center">
          <n-button size="small" @click="importModalVisible = true">
            <template #icon>
              <n-icon>
                <Upload />
              </n-icon>
            </template>
            导入
          </n-button>
          <n-button type="primary" size="small" @click="createModalVisible = true">
            <template #icon>
              <n-icon>
                <Plus />
              </n-icon>
            </template>
            创建配置
          </n-button>
        </n-flex>
      </template>
    </n-page-header>

    <div class="profiles-main">
      <div v-if="profilesStore.loading" class="profiles-spin">
        <n-spin />
      </div>

      <n-empty v-if="!profilesStore.profiles.length" />

      <div v-else class="profiles-grid">
        <ProfileCard
          v-for="profile of profilesStore.profiles"
          :key="profile.name"
          :profile="profile"
        />
      </div>
    </div>

    <!--导入配置-->
    <n-modal
      v-model:show="importModalVisible"
      preset="dialog"
      title="导入配置"
      positive-text="导入"
      negative-text="取消"
      :positive-button-props="{loading: profileImportRef?.uploading, disabled: profileImportRef?.disabled}"
      :mask-closable="!profileImportRef?.uploading"
      :style="{ width: 'min(420px, calc(100vw - 32px))' }"
      @positive-click="handleImport"
    >
      <ProfileImport ref="profileImportRef" />
    </n-modal>
    <!--导入配置 End-->

    <!--创建配置-->
    <n-modal
      v-model:show="createModalVisible"
      preset="dialog"
      title="创建配置"
      positive-text="创建"
      negative-text="取消"
      :loading="profileCreateRef?.loading"
      :mask-closable="!profileCreateRef?.loading"
      :style="{ width: 'min(420px, calc(100vw - 32px))' }"
      @positive-click="handleCreate"
    >
      <ProfileCreate ref="profileCreateRef" />
    </n-modal>
    <!--创建配置 End-->

  </div>
</template>

<style scoped lang="less">
.profiles-view {
  display: flex;
  flex-flow: column;

  .profiles-main {
    flex: 1;
    padding: 20px;
    display: flex;
    flex-flow: column;
    position: relative;

    .profiles-spin {
      position: absolute;
      z-index: 1;
      inset: 0;
      display: grid;
      place-content: center;
    }

    .profiles-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 420px), 1fr));
      gap: 14px;
    }
  }
}
</style>

<!--
账户管理(@2026-12-26)
- 创建用户
- 用户列表
  - 编辑
  - 启用/禁用
  - 删除
-->
<script lang="ts">
import { type DataTableColumns, type FormRules, type FormInst, NTag, NFlex, NText, NButton, NPopconfirm } from 'naive-ui'
import { h } from 'vue'
import { ManagedUser } from '@/models/ManagedUser.ts'
import { getManagedUsersApi, createManagedUserApi, updateManagedUserApi, deleteManagedUserApi } from '@/api/auth.ts'
import { formatTime } from '@/utils/format.ts'
import * as validator from '@/utils/validate.ts'

type UserFormModel = Pick<ManagedUser, 'username' | 'role' | 'status' | 'profiles'> & {
  password: string
}
</script>
<script setup lang="ts">
const users = ref<ManagedUser[]>([])
const profiles = ref<string[]>([])
const loading = ref(false)
// 更新中
const updatingIds = reactive<Set<ManagedUser['id']>>(new Set())
// 删除中
const deletingIds = reactive<Set<ManagedUser['id']>>(new Set())
// 创建/编辑中
const submitting = ref(false)

const columns: DataTableColumns<ManagedUser> = [
  {
    title: '用户名',
    key: 'username',
    width: 140
  },
  {
    title: '角色',
    key: 'role',
    width: 120,
    render: (row) => h(
      NTag,
      { size: 'small', type: row.role === ManagedUser.RoleEnum.SuperAdmin ? 'warning' : 'default' },
      {
        default: () => ManagedUser.RoleEnum[row.role]
      }
    )
  },

  {
    title: '状态',
    key: 'status',
    width: 100,
    render: (row) => h(
      NTag,
      { size: 'small', type: row.status === ManagedUser.StatusEnum.Active ? 'success' : 'error' },
      {
        default: () => ManagedUser.StatusEnum[row.status]
      }
    )
  },

  {
    title: '可访问配置',
    key: 'profiles',
    minWidth: 200,
    render: (row) => row.role === ManagedUser.RoleEnum.SuperAdmin
      ? h(NText, null, { default: () => '全部配置' })
      : h(
        NFlex,
        { size: 4 },
        {
          default: () => row.profiles.length
            ? row.profiles.map(profile => h(NTag, { size: 'small', bordered: false }, { default: () => profile }))
            : h(NText, null, { default: () => '未关联配置' })
        })
  },

  {
    title: '创建时间',
    key: 'created_at',
    width: 180,
    render: (row) => formatTime(row.created_at as number)
  },

  {
    title: '最近登录',
    key: 'last_login_at',
    width: 180,
    render: (row) => formatTime(row.last_login_at as number)
  },

  {
    title: '操作',
    key: '操作',
    width: 220,
    render: (row) => h(NFlex, { size: 8 }, {
      default: () => [
        h(
          NButton,
          { size: 'small', onClick: () => openEdit(row) },
          {
            default: () => '编辑'
          }),
        h(
          NButton,
          {
            size: 'small',
            type: row.status === ManagedUser.StatusEnum.Active ? 'warning' : 'primary',
            ghost: true,
            loading: updatingIds.has(row.id),
            onClick: () => setStatus(row, row.status === ManagedUser.StatusEnum.Active ? ManagedUser.StatusEnum.Disabled : ManagedUser.StatusEnum.Active)
          },
          {
            default: () => row.status === ManagedUser.StatusEnum.Active ? '禁用' : '启用'
          }),
        h(
          NPopconfirm,
          { onPositiveClick: () => removeUser(row) },
          {
            trigger: () => h(
              NButton,
              { size: 'small', type: 'error', ghost: true, loading: deletingIds.has(row.id) },
              { default: () => '删除' }
            ),
            default: () => '确认删除？'
          })
      ]
    })
  }
]

// 创建用户-表单规则
const createUserRules: FormRules = {
  username: [
    {
      required: true,
      trigger: ['blur'],
      validator(_, value: string) {
        if (!value) {
          return new Error(`请填写用户名`)
        }
        return validator.validatePassword(value)
      }
    }
  ],
  password: [
    {
      required: true,
      trigger: ['blur'],
      validator(_, value: string) {
        if (!value) {
          return new Error(`请填写密码`)
        }
        return validator.validatePassword(value)
      }
    }
  ]
}

// 创建用户-弹窗&表单
const createUserModal = reactive<{
  visible: boolean
  formModel: UserFormModel
}>({
  visible: false,
  formModel: {} as UserFormModel
})

// 编辑用户-弹窗&表单
const editUserModal = reactive<{
  visible: boolean
  user: ManagedUser | null
  action: string
  formModel: UserFormModel
}>({
  visible: false,
  user: null,
  formModel: {} as UserFormModel,
  get action() {
    return this.user ? '编辑' : '新增'
  }
})
const createFormRef = useTemplateRef<FormInst>('createFormRef')
const profilesOptions = computed(() => profiles.value.map(profile => ({ label: profile, value: profile })))

loadUsers()

// 获取：用户列表
async function loadUsers() {
  loading.value = true
  try {
    const res = await getManagedUsersApi()
    users.value = ManagedUser.form(res.users)
    profiles.value = res.profiles
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

// 打开：“创建用户”弹窗
function openCreate() {
  createUserModal.visible = true
  createUserModal.formModel = {
    username: '',
    password: '',
    role: ManagedUser.RoleEnum.Admin,
    status: ManagedUser.StatusEnum.Active,
    profiles: []
  }
}

// 打开：“编辑用户”弹窗
function openEdit(user: ManagedUser) {
  editUserModal.visible = true
  editUserModal.user = user
  editUserModal.formModel = {
    username: user.username,
    password: '',
    role: user.role,
    status: user.status,
    profiles: user.profiles
  }
}

// 创建用户
async function handleCreateUser() {
  try {
    await createFormRef.value?.validate()
  } catch (_) {
    return false
  }
  submitting.value = true
  try {
    const { username, password, role, status, profiles: _profiles } = createUserModal.formModel
    const payload = {
      username,
      password,
      role,
      status,
      profiles: role === ManagedUser.RoleEnum.SuperAdmin ? [] : _profiles,
      defaultProfile: _profiles[0] || null
    }
    const res = await createManagedUserApi(payload)
    users.value = res.users
    profiles.value = res.profiles
    window.$message?.success(`创建用户成功`)
  } catch (e) {
    window.$message?.error(`创建用户失败`)
    return false
  } finally {
    submitting.value = false
  }
}

// 编辑用户
async function handleEditUser() {
  const { username, password } = editUserModal.formModel
  try {
    const ret = validator.validateUsername(username)
    if (ret !== true) {
      throw new Error('用户名' + ret.message)
    }

    if (password) {
      const ret = validator.validatePassword(password)
      if (ret !== true) {
        throw new Error('密码' + ret.message)
      }
    }
  } catch (e) {
    window.$message?.warning((e as Error).message)
    return false
  }

  submitting.value = true
  try {
    const { username, password, role, status, profiles: _profiles } = editUserModal.formModel
    const payload = {
      username,
      password,
      role,
      status,
      profiles: role === ManagedUser.RoleEnum.SuperAdmin ? [] : _profiles,
      defaultProfile: _profiles[0] || null
    }
    const res = await updateManagedUserApi(editUserModal.user!.id, payload)
    users.value = res.users
    profiles.value = res.profiles
    window.$message?.success(`${editUserModal.action}用户成功`)
  } catch (e) {
    window.$message?.error(`${editUserModal.action}用户失败`)
    return false
  } finally {
    submitting.value = false
  }
}

// 启用/禁用用户
async function setStatus(user: ManagedUser, status: ManagedUser['status']) {
  updatingIds.add(user.id)
  try {
    const res = await updateManagedUserApi(user.id, { status })
    users.value = res.users
    profiles.value = res.profiles
    window.$message?.success('更新成功')
  } catch (e) {
    console.error(e)
    window.$message?.error('更新失败')
  } finally {
    updatingIds.delete(user.id)
  }
}

// 删除用户
async function removeUser(user: ManagedUser) {
  deletingIds.add(user.id)
  try {
    const res = await deleteManagedUserApi(user.id)
    users.value = res.users
    profiles.value = res.profiles
    window.$message?.success('删除成功')
  } catch (e) {
    console.error(e)
    window.$message?.error('删除失败')
  } finally {
    deletingIds.delete(user.id)
  }
}

</script>

<template>
  <div class="users-settings">
    <n-flex justify="space-between">
      <div>
        <n-h4 style="margin: 0 0 6px 0;">账户管理</n-h4>
        <n-p style="margin: 0 0 16px;">创建用户、分配角色，并控制普通管理员可访问的配置。</n-p>
      </div>
      <n-button type="primary" @click="openCreate()">创建用户</n-button>
    </n-flex>

    <n-data-table
      :columns="columns"
      :data="users"
      :loading="loading"
      :bordered="false"
      size="small"
    />

    <!--创建用户-->
    <n-modal
      v-model:show="createUserModal.visible"
      :loading="submitting"
      title="创建用户"
      preset="dialog"
      negative-text="取消"
      positive-text="创建"
      @positive-click="handleCreateUser()"
    >
      <n-form :model="createUserModal.formModel" :rules="createUserRules" ref="createFormRef">
        <n-form-item label="用户名" path="username">
          <n-input v-model:value="createUserModal.formModel.username" placeholder="用户名" />
        </n-form-item>
        <n-form-item label="新密码" path="password">
          <n-input v-model:value="createUserModal.formModel.password" type="password" placeholder="密码" />
        </n-form-item>
        <n-form-item label="角色" path="role">
          <n-select v-model:value="createUserModal.formModel.role" :options="[...ManagedUser.RoleEnum]" />
        </n-form-item>
        <n-form-item label="状态" path="status">
          <n-select v-model:value="createUserModal.formModel.status" :options="[...ManagedUser.StatusEnum]" />
        </n-form-item>
        <n-form-item v-if="createUserModal.formModel.role !== ManagedUser.RoleEnum.SuperAdmin" label="可访问配置" path="profiles">
          <n-select v-model:value="createUserModal.formModel.profiles" :options="profilesOptions" multiple clearable filterable />
        </n-form-item>
      </n-form>
    </n-modal>
    <!--创建用户 End-->

    <!--编辑用户-->
    <n-modal
      v-model:show="editUserModal.visible"
      :loading="submitting"
      :title="`${editUserModal.action}用户`"
      preset="dialog"
      negative-text="取消"
      positive-text="编辑"
      @positive-click="editUserModal.user ? handleEditUser() : handleCreateUser()"
    >
      <n-form :model="editUserModal.formModel">
        <n-form-item label="用户名" path="username">
          <n-input v-model:value="editUserModal.formModel.username" placeholder="用户名" />
        </n-form-item>
        <n-form-item label="新密码（留空不修改）" path="password">
          <n-input v-model:value="editUserModal.formModel.password" type="password" placeholder="密码" />
        </n-form-item>
        <n-form-item label="角色" path="role">
          <n-select v-model:value="editUserModal.formModel.role" :options="[...ManagedUser.RoleEnum]" />
        </n-form-item>
        <n-form-item label="状态" path="status">
          <n-select v-model:value="editUserModal.formModel.status" :options="[...ManagedUser.StatusEnum]" />
        </n-form-item>
        <n-form-item v-if="editUserModal.formModel.role !== ManagedUser.RoleEnum.SuperAdmin" label="可访问配置" path="profiles">
          <n-select v-model:value="editUserModal.formModel.profiles" :options="profilesOptions" multiple clearable filterable />
        </n-form-item>
      </n-form>
    </n-modal>
    <!--编辑用户 End-->
  </div>
</template>

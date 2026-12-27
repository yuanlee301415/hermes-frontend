<!--
设置》当前用户（@2026-12-23）
- 头像
  - 修改头像
- 用户列表
  - 修改密码
  - 修改用户名
- 锁定的 IP 列表
-->
<script lang="ts">
import type { FormRules, FormItemRule, UploadCustomRequestOptions, FormInst } from 'naive-ui'
import multiavatar from '@multiavatar/multiavatar'
import { ManagedUser } from '@/models/ManagedUser.ts'
import { type UserAvatar, type LockedIp, getAuthUserApi, getAuthUserAvatarApi, getLockedIpsApi, updateUserAvatarApi, resetUserAvatarApi, changePasswordApi, changeUsernameApi } from '@/api/auth.ts'
import { formatBytes } from '@/utils/format.ts'
import { uuid } from '@/utils/uuid.ts'
import * as validator from '@/utils/validate.ts'

const ACCEPTS = ['.PNG', '.JPG', '.JPEG', '.WebP']
const MAX_SIZE = 500 * 1024 // 500KB
const AVATAR_SIZE = 80

// “密码”校验规则
function validatePassword(value: string, label: string) {
  if (!value) {
    return new Error(`请填写${label}`)
  }
  return validator.validatePassword(value)
}

// “用户名”校验规则
function validateUsername(value: string, label: string) {
  if (!value) {
    return new Error(`请填写${label}`)
  }
  return validator.validateUsername(value)
}

</script>

<script setup lang="ts">
import ProfileAvatar from '@/components/hermes/profiles/ProfileAvatar/index.vue'

// 用户名
const username = ref<ManagedUser['username'] | null>(null)
// 头像
const avatar = ref<UserAvatar | null>(null)
// 头像上传中
const uploading = ref(false)
// 锁定的 IP
const lockedIps = ref<LockedIp[]>([])
// 重试中
const loadingLocks = ref(false)

// 修改密码-弹窗 & 表单
const changePasswordModal = reactive<{
  visible: boolean
  changing: boolean
  form: {
    current: string
    new: string
    confirm: string
  }
}>({
  // 弹窗是否可见
  visible: false,
  // 修改中
  changing: false,
  // 表单数据
  form: {
    // 当前密码
    current: '',
    // 新密码
    new: '',
    // 确认密码
    confirm: ''
  }
})

// 修改密码-表单规则
const changePasswordRules: FormRules = {
  current: [
    {
      required: true,
      trigger: ['blur'],
      validator(_, value: string) {
        return validatePassword(value, '当前密码')
      }
    }
  ],
  new: [
    {
      required: true,
      trigger: ['blur'],
      validator(_, value: string) {
        return validatePassword(value, '新密码')
      }
    }
  ],
  confirm: [
    {
      required: true,
      trigger: ['blur'],
      validator(_, value: string) {
        const res = validatePassword(value, '确认密码')
        if (res !== true) return res
        if (!validatePasswordSame(_, value)) {
          return new Error('两次密码输入不一致')
        }
        return true
      }
    }
  ]
}

const passwordFormRef = useTemplateRef<FormInst>('passwordFormRef')

// 修改用户名-弹窗 & 表单
const changeUsernameModal = reactive<{
  visible: boolean
  changing: boolean
  form: {
    current: string
    username: string
  }
}>({
  // 弹窗是否可见
  visible: false,
  // 修改中
  changing: false,
  // 表单数据
  form: {
    // 当前密码
    current: '',
    // 新用户名
    username: ''
  }
})

// 修改用户名-表单规则
const changeUsernameRules: FormRules = {
  current: [
    {
      required: true,
      trigger: ['blur'],
      validator(_, value: string) {
        return validatePassword(value, '当前密码')
      }
    }
  ],
  username: [
    {
      required: true,
      trigger: ['blur'],
      validator(_, value: string) {
        return validateUsername(value, '用户名')
      }
    }
  ]
}

const usernameFormRef = useTemplateRef<FormInst>('usernameFormRef')

getAuthUser()
loadLockedIps()

// “确认密码”校验规则
function validatePasswordSame(_: FormItemRule, value: string): boolean {
  return value === changePasswordModal.form.new
}

// 获取用户信息
async function getAuthUser() {
  try {
    const [userRes, avatarRes] = await Promise.allSettled([
      getAuthUserApi(),
      getAuthUserAvatarApi()
    ])
    username.value = userRes.status === 'fulfilled' ? userRes.value.username : null
    avatar.value = avatarRes.status === 'fulfilled' ? avatarRes.value : { type: 'default', seed: username.value || 'default' }
  } catch (e) {
    console.error(e)
  }
}

// 获取锁定的 IP
async function loadLockedIps() {
  loadingLocks.value = true
  try {
    lockedIps.value = await getLockedIpsApi()
  } catch (e) {
    console.error(e)
  } finally {
    loadingLocks.value = false
  }
}

// 更新用户头像
async function handleUploadAvatar({ file, onError, onFinish }: UploadCustomRequestOptions) {
  if (!(file && file.file)) return
  if (!ACCEPTS.some(type => file.file!.type === `image/${type.slice(1).toLowerCase()}`)) {
    onError()
    window.$dialog?.warning({ title: '图片格式不支持', content: `请选择 ${ACCEPTS.join()} 图片` })
    return
  }

  if (file.file!.size > MAX_SIZE) {
    onError()
    window.$dialog?.warning({ title: '图片过大', content: `头像图片不能超过 ${formatBytes(MAX_SIZE)}` })
    return
  }

  uploading.value = true
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(reader.error || new Error('Failed to read file.'))
    reader.readAsDataURL(file.file!)
  })

  try {
    const res = await updateUserAvatarApi({ type: 'image', dataUrl })
    if (res.success) {
      avatar.value = { type: 'image', dataUrl }
      onFinish()
      window.$message?.success('更新头像成功')
    } else {
      onError()
    }
  } catch (e) {
    console.error(e)
    window.$message?.error((e as Error).message || '更新头像失败')
    onError()
  } finally {
    uploading.value = false
  }
}

// 随机生成
async function handleRandomAvatar() {
  uploading.value = true
  try {
    const seed = `${username.value || 'default'}-${Date.now()}-${uuid()}`
    const svg = multiavatar(seed)
    const dataUrl = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)))
    await updateUserAvatarApi({ type: 'image', dataUrl, seed })
    avatar.value = { type: 'image', dataUrl, seed }
    window.$message?.success('更新头像成功')
  } catch (e: any) {
    window.$message?.error((e as Error).message || '更新头像失败')
  } finally {
    uploading.value = false
  }
}

// 恢复默认
async function handleResetAvatar() {
  uploading.value = true
  try {
    await resetUserAvatarApi()
    avatar.value = { type: 'default', seed: username.value || 'default' }
    window.$message?.success('恢复默认头像成功')
  } catch (e) {
    console.error(e)
    window.$message?.error((e as Error).message || '恢复默认头像失败')
  } finally {
    uploading.value = false
  }
}

// 打开：“修改密码”弹窗
function handleOpenChangePasswordModal() {
  changePasswordModal.visible = true
  changePasswordModal.form = {
    current: '',
    new: '',
    confirm: ''
  }
}

// 修改密码
async function handleChangePassword() {
  try {
    await passwordFormRef.value?.validate()
  } catch (_) {
    return false
  }

  changePasswordModal.changing = true

  try {
    await changePasswordApi(changePasswordModal.form.current, changePasswordModal.form.new)
    window.$message?.success('密码修改成功')
    return true
  } catch (e) {
    console.error(e)
    window.$message?.error('密码修改失败')
    return false
  } finally {
    changePasswordModal.changing = false
  }
}

// 打开：“修改用户名”弹窗
function handleOpenChangeUsernameModal() {
  changeUsernameModal.visible = true
  changeUsernameModal.form = {
    current: '',
    username: ''
  }
}

// 修改用户名
async function handleChangeUsername() {
  try {
    await usernameFormRef.value?.validate()
  } catch (_) {
    return false
  }

  changeUsernameModal.changing = true

  try {
    await changeUsernameApi(changeUsernameModal.form.current, changeUsernameModal.form.username)
    window.$message?.success('用户名修改成功')
    return true
  } catch (e) {
    window.$message?.error('用户名修改失败')
    return false
  } finally {
    changeUsernameModal.changing = false
  }
}

</script>

<template>
  <div class="account-settings">

    <n-p style="--n-margin: 0;">管理用于登录的用户名和密码。</n-p>

    <div class="avatar-section">
      <n-list style="--n-color: transparent;">
        <n-list-item>
          <n-h6>用户头像</n-h6>
          <n-thing content-indented>
            <template #avatar>
              <div class="avatar-box" :style="`width: ${AVATAR_SIZE}px; height: ${AVATAR_SIZE}px;`">
                <ProfileAvatar
                  v-if="avatar && username"
                  :name="username"
                  :avatar="avatar?.type === 'image' && avatar.dataUrl ? {type: 'image', dataUrl: avatar.dataUrl} : null"
                  :size="AVATAR_SIZE"
                />
              </div>
            </template>
            <n-p style="--n-margin: 12px 0;">支持 {{ ACCEPTS.join() }}，最大 {{ formatBytes(MAX_SIZE) }}</n-p>
            <n-flex>
              <n-upload abstract :accept="ACCEPTS.join(',')" :custom-request="handleUploadAvatar">
                <n-upload-trigger abstract #="{ handleClick }">
                  <n-button :disabled="uploading" @click="handleClick">上传图片</n-button>
                </n-upload-trigger>
              </n-upload>
              <n-button :disabled="uploading" @click="handleRandomAvatar()">随机生成</n-button>
              <n-button :disabled="uploading" @click="handleResetAvatar()">恢复默认</n-button>
            </n-flex>
          </n-thing>
        </n-list-item>

        <n-list-item>
          <n-flex justify="space-between" align="center">
            <n-text>当前账户：{{ username }}</n-text>
            <n-flex>
              <n-button :disabled="changePasswordModal.changing" @click="handleOpenChangePasswordModal()">修改密码</n-button>
              <n-button :disabled="changeUsernameModal.changing" @click="handleOpenChangeUsernameModal()">修改用户名</n-button>
            </n-flex>
          </n-flex>
        </n-list-item>

        <n-list-item>
          <n-h6>锁定 IP 管理</n-h6>
          <n-flex justify="space-between" align="center">
            <n-text>{{ lockedIps.length }} 个 IP 被锁定</n-text>
            <n-flex>
              <n-button :loading="loadingLocks" @click="loadLockedIps()">重试</n-button>
            </n-flex>
          </n-flex>
          <n-p :depth="3">暂无锁定 IP</n-p>
        </n-list-item>
      </n-list>
    </div>

    <!--修改密码-->
    <n-modal
      v-model:show="changePasswordModal.visible"
      title="修改密码"
      preset="dialog"
      negative-text="取消"
      positive-text="修改"
      :loading="changePasswordModal.changing"
      @positive-click="handleChangePassword()"
    >
      <n-form :model="changePasswordModal.form" :rules="changePasswordRules" ref="passwordFormRef">
        <n-form-item label="当前密码" path="current">
          <n-input v-model:value="changePasswordModal.form.current" type="password" placeholder="当前密码" maxlength="20" />
        </n-form-item>
        <n-form-item label="新密码" path="new">
          <n-input v-model:value="changePasswordModal.form.new" type="password" placeholder="新密码" maxlength="20" />
        </n-form-item>
        <n-form-item label="确认密码" path="confirm">
          <n-input v-model:value="changePasswordModal.form.confirm" type="password" placeholder="确认密码" maxlength="20" />
        </n-form-item>
      </n-form>
    </n-modal>
    <!--修改密码 End-->

    <!--修改用户名-->
    <n-modal
      v-model:show="changeUsernameModal.visible"
      title="修改用户名"
      preset="dialog"
      negative-text="取消"
      positive-text="修改"
      :loading="changeUsernameModal.changing"
      @positive-click="handleChangeUsername()"
    >
      <n-form :model="changeUsernameModal.form" :rules="changeUsernameRules" ref="usernameFormRef">
        <n-form-item label="当前密码" path="current">
          <n-input v-model:value="changeUsernameModal.form.current" type="password" placeholder="当前密码" maxlength="20" />
        </n-form-item>
        <n-form-item label="新用户名" path="username">
          <n-input v-model:value="changeUsernameModal.form.username" placeholder="新用户名" maxlength="20" />
        </n-form-item>
      </n-form>
    </n-modal>
    <!--修改用户名 End-->
  </div>
</template>

<style scoped lang="less">
.account-settings {
  padding: 8px 0;

  .avatar-section {
    .avatar-box {
      border-radius: 50%;
    }

    :deep(.n-list) {
      li {
        padding: 20px 0;
      }
    }

    :deep(.n-thing) {
      align-items: center;
    }
  }
}
</style>

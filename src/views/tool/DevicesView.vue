<!--
设备（@2026-12-17）
-->
<script setup lang="ts">
import { Refresh } from '@vicons/ionicons5'
import { type LanDiscoveryState, type LanEndpointKind, getLanDevicesApi } from '@/api/devices.ts'

// 设备状态
const state = ref<LanDiscoveryState>({
  // 扫描中
  scanning: false,
  // 上次扫描时间
  last_scanned_at: null,
  // 设备列表
  devices: [],
  // 申请列表
  requests: []
})

const loading = ref(false)

// 设备列表
const devices = computed(() => [...state.value.devices].sort((a, b) => {
  const onlineOrder = Number(Boolean(a.online)) - Number(Boolean(b.online))
  if (onlineOrder !== 0) return onlineOrder
  const kindOrder = endpointOrder(a.endpoint_kind) - endpointOrder(b.endpoint_kind)
  if (kindOrder !== 0) return kindOrder
  return a.id.localeCompare(b.id)
}))

getDeviceState()

// 获取：设备状态
async function getDeviceState() {
  loading.value = true
  try {
    state.value = await getLanDevicesApi()
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

// 端点排序
function endpointOrder(kind: LanEndpointKind): number {
  if (kind === 'web') return 0
  if (kind === 'desktop') return 1
  return 2
}

// 序列化 ISO 格式时间字符串
function formatTime(value: string | null): string {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  return date.toLocaleString()
}
</script>

<template>
  <div class="devices-view h-full">
    <n-page-header class="page-header">
      <template #title>设备</template>
      <template #extra>
        <n-flex align="center">
          <n-input size="small" placeholder="https://device.example.com" style="width: 20rem;" />
          <n-button size="small">远程配对</n-button>
          <n-button size="small">复制配对链接</n-button>
          <n-text>{{ devices.length }} 设备</n-text>
          <n-text>上次扫描：{{ state.last_scanned_at ? formatTime(state.last_scanned_at) : '从未' }}</n-text>
          <n-button size="small">申请列表</n-button>
          <n-button size="small" type="primary" :loading="loading" @click="getDeviceState()">
            <template #icon>
              <n-icon>
                <Refresh />
              </n-icon>
            </template>
            刷新
          </n-button>
        </n-flex>
      </template>
    </n-page-header>

    <div class="devices-main">
      <n-empty v-if="!devices.length" description="暂无设备">
        <template #extra>
          <n-button :loading="loading" @click="getDeviceState()">
            <template #icon>
              <n-icon>
                <Refresh />
              </n-icon>
            </template>
            刷新
          </n-button>
        </template>
      </n-empty>

      <div class="devices-list"></div>

    </div>

  </div>
</template>

<style scoped lang="less">
.devices-view {
  display: flex;
  flex-flow: column;

  .devices-main {
    flex: 1;
    padding: 20px;
    display: flex;
    flex-flow: column;
    gap: 15px;
  }
}
</style>

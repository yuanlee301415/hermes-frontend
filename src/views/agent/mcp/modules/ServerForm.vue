<!--
新增/编辑服务器-表单
- 输入模式
- 输入内容
-->
<script lang="ts">
import { load, dump, JSON_SCHEMA } from 'js-yaml'
import { type FormAction, FORM_ACTION } from '@/constants/form-action.ts'

export interface ServerFormExpose {
  submit(): Record<string, unknown> | null
}

type InputMode = typeof INPUT_MODE[keyof typeof INPUT_MODE]

const JSON_PLACEHOLDER = '{\n  "my-server": {\n    "command": "npx",\n    "args": ["-y", "@modelcontextprotocol/server-filesystem", "/path"]\n  }\n}'
const YAML_PLACEHOLDER = 'my-server:\n  command: npx\n  args:\n    - "-y"\n    - "@modelcontextprotocol/server-filesystem"\n    - "/path"'

// 输入模式
const INPUT_MODE = {
  // JSON 格式
  JSON: 'json',
  // YAML 格式
  YAML: 'yaml'
} as const
</script>

<script setup lang="ts">
const props = defineProps<{
  action: FormAction
  config: Record<string, unknown> | null
}>()

// 表单数据
const serverForm = reactive<{
  // 输入模式
  inputMode: InputMode
  // 输入内容
  text: string
  // 错误提示
  error: string
  // Placeholder
  readonly placeholder: string
}>({
  inputMode: INPUT_MODE.JSON,
  text: props.config ? JSON.stringify(props.config, null, 2) : '',
  error: '',
  get placeholder() {
    return this.inputMode === INPUT_MODE.JSON ? JSON_PLACEHOLDER : YAML_PLACEHOLDER
  }
})

// 格式化-定时器
let formatTimer: ReturnType<typeof setTimeout> | null = null

defineExpose({
  submit
})

// 切换：输入模式
function handleModeChange(mode: InputMode) {
  if (!serverForm.text.trim()) return

  const oldMode = mode === INPUT_MODE.JSON ? INPUT_MODE.YAML : INPUT_MODE.JSON
  let data: Record<string, unknown> | null = null
  try {
    if (oldMode === INPUT_MODE.JSON) {
      data = JSON.parse(serverForm.text)
    } else {
      data = load(serverForm.text, { schema: JSON_SCHEMA }) as Record<string, unknown>
    }
  } catch {
    try {
      if (mode === INPUT_MODE.JSON) {
        data = JSON.parse(serverForm.text)
      } else {
        data = load(serverForm.text, { schema: JSON_SCHEMA }) as Record<string, unknown>
      }
    } catch {
      return
    }
  }
  if (!data || typeof data !== 'object') return
  if (mode === INPUT_MODE.JSON) {
    serverForm.text = JSON.stringify(data, null, 2)
  } else {
    serverForm.text = dump(data, { indent: 2, lineWidth: -1 }).trimEnd()
  }
  serverForm.error = ''
}

// 解析输入的配置为 JSON 或 YAML 格式
function parseConfig(text: string): { data: Record<string, unknown> | null; error: string } {
  if (serverForm.inputMode === INPUT_MODE.JSON) {
    try {
      const obj = JSON.parse(text)
      if (typeof obj !== 'object' || obj === null || Array.isArray(obj)) {
        return { data: null, error: 'JSON 格式错误' }
      }
      return { data: obj, error: '' }
    } catch {
      return { data: null, error: 'JSON 格式错误' }
    }
  } else {
    try {
      const obj = load(text, { schema: JSON_SCHEMA })
      if (typeof obj !== 'object' || obj === null || Array.isArray(obj)) {
        return { data: null, error: 'YAML 格式错误' }
      }
      return { data: obj as Record<string, unknown>, error: '' }
    } catch (e: any) {
      return { data: null, error: `YAML 格式错误: ${e.message || ''}` }
    }
  }
}

// 从配置中提取服务器数据
function extractServers(data: Record<string, unknown> | null): { servers: Record<string, unknown>; error: string } {
  if (!data) return { servers: {}, error: '配置格式错误' }
  // Unwrap mcpServers/mcp_servers wrapper
  if (data.mcpServers && typeof data.mcpServers === 'object' && !data.command) {
    return { servers: data.mcpServers as Record<string, unknown>, error: '' }
  }
  if (data.mcp_servers && typeof data.mcp_servers === 'object' && !data.command) {
    return { servers: data.mcp_servers as Record<string, unknown>, error: '' }
  }
  return { servers: data, error: '' }
}

/**
 * 侦听输入
 * - 解析&校验输入内容
 * @param text 输入内容
 */
function handleInput(text: string) {
  if (formatTimer) clearTimeout(formatTimer)
  if (!text.trim()) {
    serverForm.error = ''
    return
  }
  const { data, error: parseErr } = parseConfig(text)
  if (parseErr) {
    serverForm.error = parseErr
    return
  }
  const { servers: extracted, error: extractErr } = extractServers(data)
  if (extractErr) {
    serverForm.error = extractErr
    return
  }
  serverForm.error = ''
  formatTimer = setTimeout(() => {
    const formatted = serverForm.inputMode === INPUT_MODE.JSON
      ? JSON.stringify(extracted, null, 2)
      : dump(extracted, { indent: 2, lineWidth: -1 }).trimEnd()
    if (formatted !== text) serverForm.text = formatted
  }, 1500)
}

/**
 * 校验配置
 * @param name 服务器名称
 * @param config 配置
 */
function validateServerConfig(name: string, config: unknown): string | null {
  if (typeof config !== 'object' || config === null) {
    return `${name}: 服务器配置无效`
  }
  const cfg = config as Record<string, unknown>
  if (!cfg.command && !cfg.url) {
    return `${name}: 必须包含 command 或 url`
  }
  return null
}

/**
 * 解析校验
 * @param text 输入内容
 */
function parseAndValidate(text: string): { servers: Record<string, unknown>; error: string } {
  const { data, error: parseErr } = parseConfig(text)
  if (parseErr) return { servers: {}, error: parseErr }
  const { servers, error: extractErr } = extractServers(data)
  if (extractErr) return { servers: {}, error: extractErr }
  // Validate each server has command or url
  for (const [name, config] of Object.entries(servers)) {
    const err = validateServerConfig(name, config)
    if (err) return { servers: {}, error: err }
  }
  return { servers, error: '' }
}

// 提交
function submit() {
  if (formatTimer) {
    clearTimeout(formatTimer)
    formatTimer = null
  }

  const { servers: parsed, error: validationErr } = parseAndValidate(serverForm.text)
  if (validationErr) {
    serverForm.error = validationErr
    return null
  }

  if (props.action === FORM_ACTION.Add && !Object.keys(parsed).length) {
    serverForm.error = '配置格式错误'
    return null
  }

  serverForm.error = ''

  return parsed
}

</script>

<template>
  <n-flex class="server-form" :wrap="false" :size="12" vertical>
    <n-radio-group v-model:value="serverForm.inputMode" size="small" style="text-align: center;" @update:value="handleModeChange">
      <n-radio-button :value="INPUT_MODE.JSON">JSON</n-radio-button>
      <n-radio-button :value="INPUT_MODE.YAML">YAML</n-radio-button>
    </n-radio-group>
    <n-input
      v-model:value="serverForm.text"
      :rows="20"
      :placeholder="serverForm.placeholder"
      :status="serverForm.error ? 'error' : undefined"
      type="textarea"
      @input="handleInput"
    />
    <n-text v-show="serverForm.error" type="error" :depth="2">{{ serverForm.error }}</n-text>
  </n-flex>
</template>

<style scoped lang="less">
.server-form {
  padding: 10px 0;
}
</style>

/*
* 表单动作
* */

export const FORM_ACTION = {
  // 新增
  Add: 'add',
  // 编辑
  Edit: 'edit'
} as const

export type FormAction = typeof FORM_ACTION[keyof typeof FORM_ACTION]

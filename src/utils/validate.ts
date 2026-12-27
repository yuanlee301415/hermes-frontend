/*
* 校验规则
* */

// 用户名
export function validateUsername(username: string): true | Error {
  const reg = /^[a-zA-Z][a-zA-Z0-9]{4,19}$/
  return reg.test(username) ? true : new Error('应为 5~20 位大小写字母或数字')
}

// 密码
export function validatePassword(password: string): true | Error {
  const reg = /^[a-zA-Z0-9]{6,20}$/
  return reg.test(password) ? true : new Error('应为 6~20 位大小写字母或数字且以大小写字母开头')
}

/*
* 日志 Models
* */

// 日志等级
const LEVEL = {
  Error: 'ERROR',
  Warning: 'WARNING',
  Info: 'INFO',
  Debug: 'DEBUG'
} as const

/**
 * 日志类型（文件）
 */
export class LogFile {
  name: string
  size: string
  modified: string

  constructor(_: LogFile) {
    const { name, size, modified } = { ..._ }
    this.name = name
    this.size = size
    this.modified = modified
  }
}

/**
 * 日志
 */
export class LogEntry {
  timestamp: string
  level: typeof LEVEL[keyof typeof LEVEL]
  logger: string
  message: string
  raw: string

  constructor(_: LogEntry) {
    const { timestamp, level, logger, message, raw } = { ..._ }
    this.timestamp = timestamp
    this.level = level
    this.logger = logger
    this.message = message
    this.raw = raw
  }

  static LEVEL = LEVEL

  static from<T extends LogEntry>(list: T[]) {
    if (!list?.length) return []
    return list.flatMap(_ => _ ? [new this(_)] : [])
  }
}

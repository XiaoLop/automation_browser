import type { LoggerInfo } from '../types'

export class BrowserLogger {
  callback: ((info: LoggerInfo) => void) | null
  errorCount: number
  warnCount: number
  debugCount: number
  infoCount: number
  constructor(callback: (info: LoggerInfo) => void) {
    this.callback = callback
    this.errorCount = 0
    this.warnCount = 0
    this.debugCount = 0
    this.infoCount = 0
  }

  deactivate(){
    this.callback = null
  }

  info(message: string, meta?: Object) {
    this.infoCount++
    this.callback && this.callback({
      level: 'info',
      message,
      meta,
      stats: {
        error: this.errorCount,
        warn: this.warnCount,
        debug: this.debugCount,
        info: this.infoCount
      }
    })
  }

  error(message: string, meta?: Object) {
    this.errorCount++
    this.callback && this.callback({
      level: 'error',
      message,
      meta,
      stats: {
        error: this.errorCount,
        warn: this.warnCount,
        debug: this.debugCount,
        info: this.infoCount
      }
    })
  }

  warn(message: string, meta?: Object) {
    this.warnCount++
    this.callback && this.callback({
      level: 'warn',
      message,
      meta,
      stats: {
        error: this.errorCount,
        warn: this.warnCount,
        debug: this.debugCount,
        info: this.infoCount
      }
    })
  }

  debug(message: string, meta?: Object) {
    this.debugCount++
    this.callback && this.callback({
      level: 'debug',
      message,
      meta,
      stats: {
        error: this.errorCount,
        warn: this.warnCount,
        debug: this.debugCount,
        info: this.infoCount
      }
    })
  }
}

import { WorkerLoggerInfo, Logger } from '../types/index'

function snedMessage(message: WorkerLoggerInfo) {
  process.send?.(message)
}

export const logger: Logger = {
  debug(message: string, meta?: Object) {
    snedMessage({
      level: 'debug',
      message,
      meta
    })
  },
  error(message: string, meta?: Object) {
    snedMessage({
      level: 'error',
      message,
      meta
    })
  },
  info(message: string, meta?: Object) {
    snedMessage({
      level: 'info',
      message,
      meta
    })
  },
  warn(message: string, meta?: Object) {
    snedMessage({
      level: 'warn',
      message,
      meta
    })
  }
}

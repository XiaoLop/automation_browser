import winston from 'winston'
import DailyRotateFile from 'winston-daily-rotate-file'
import { join, dirname } from 'path'
import { mkdirSync, existsSync } from 'fs'
import { is } from '@electron-toolkit/utils'



// 创建日志目录
const logDir = join(is.dev? process.cwd() : dirname(process.execPath), './logs')

// 确保日志目录存在
if (!existsSync(logDir)) {
  mkdirSync(logDir, { recursive: true })
}

// 控制台专用格式 - 优化中文显示
const consoleFormat = winston.format.combine(
  winston.format.timestamp({ format: 'HH:mm:ss' }),
  winston.format.colorize({ all: true }),
  winston.format.printf(({ timestamp, level, message, stack, ...meta }) => {
    // 处理对象类型的消息
    let formattedMessage = message
    if (typeof message === 'object') {
      formattedMessage = JSON.stringify(
        message,
        (_, value) => {
          // 确保中文字符正确显示
          if (typeof value === 'string') {
            return value
          }
          return value
        },
        2
      )
    }

    // 处理额外的元数据
    let metaString = ''
    if (Object.keys(meta).length > 0) {
      metaString = '\n' + JSON.stringify(meta, null, 2)
    }

    return `${timestamp} [${level}]: ${stack || formattedMessage}${metaString}`
  })
)

// 文件专用格式 - 确保文件编码正确
const fileFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }), // 确保错误信息正确
  winston.format.json({ space: 2 }) // 使用 JSON 格式确保中文正确保存
)

// 创建 Winston logger
const logger = winston.createLogger({
  level: 'debug',
  transports: [
    // 控制台输出 - 使用优化的中文格式
    new winston.transports.Console({
      format: consoleFormat,
      handleExceptions: true,
      handleRejections: true
    }),

    // 错误日志文件
    new DailyRotateFile({
      filename: join(logDir, 'error-%DATE%.log'),
      datePattern: 'YYYY-MM-DD',
      level: 'error',
      maxSize: '20m',
      maxFiles: '14d',
      format: fileFormat,
      options: { encoding: 'utf8' } // 明确指定 UTF-8 编码
    }),

    // 应用日志文件
    new DailyRotateFile({
      filename: join(logDir, 'app-%DATE%.log'),
      datePattern: 'YYYY-MM-DD',
      maxSize: '20m',
      maxFiles: '30d',
      format: fileFormat,
      options: { encoding: 'utf8' }
    })
  ],
  // 全局异常处理
  exceptionHandlers: [
    new winston.transports.File({
      filename: join(logDir, 'exceptions.log'),
      options: { encoding: 'utf8' }
    })
  ],
  rejectionHandlers: [
    new winston.transports.File({
      filename: join(logDir, 'rejections.log'),
      options: { encoding: 'utf8' }
    })
  ]
})

export type LoggerInfo = {
  level: string
  message: string
  meta?: Object
  stats: {
    error: number
    warn: number
    waiting?: number
    debug: number
    info: number
  }
}

export class BrowserLogger {
  callback: (info: LoggerInfo) => void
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

  info(message: string, meta?: Object) {
    logger.info(message, meta)
    this.infoCount++
    this.callback({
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
    logger.error(message, meta)
    this.errorCount++
    this.callback({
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
    logger.warn(message, meta)
    this.warnCount++
    this.callback({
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
    logger.debug(message, meta)
    this.debugCount++
    this.callback({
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

export default logger

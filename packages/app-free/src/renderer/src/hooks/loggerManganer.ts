import { ref, reactive } from 'vue'
import { formatTime } from '@/utils/tools'

type LoggerItem = {
  level: string
  message: string
  meta?: Object,
  time: string
}

export type LoggerInfo = {
  level: string
  message: string
  meta?: Object
  stats: {
    error: number
    warn: number
    debug: number
    info: number
  }
}

// 日志最大长度
const LOGGER_MAX_LENGTH = 100

// 日志列表
export const loggerList = ref<LoggerItem[]>([])

// 脚本日志统计
export const loggerStats = reactive({
  error: 0,
  warn: 0,
  debug: 0,
  info: 0
})

// 更新日志
export const updateLogger = (info: LoggerInfo) => {

  if (loggerList.value.length > LOGGER_MAX_LENGTH) {
    loggerList.value.shift()
  }

  loggerList.value.push({
    level: info.level,
    message: info.message,
    meta: info.meta,
    time: formatTime()
  })
  loggerStats[info.level] = info.stats[info.level]
}

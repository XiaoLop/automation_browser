import path from 'path'
import fs from 'fs'
import xml2js from 'xml2js'
import type { BasConfigObject } from './bas_config'
import chokidar from 'chokidar'
import type { BasLog } from '@/types/basManager'

const typeMap = {
  Checkbox: 'Value',
  FixedInteger: 'Value',
  FilesFromDirectory: 'FilesFromDirectory',
  Select: 'Selected',
  LinesFromFile: 'Filename',
  FixedString: 'Value'
}

/**
 * 解析XML文件
 */
async function parseXmlFile(filePath: string) {
  const xmlContent = await fs.promises.readFile(filePath, 'utf-8')
  let result = null
  xml2js.parseString(xmlContent, { explicitArray: false }, (err, res) => {
    if (err) {
      throw err
    }
    result = res
  })
  return result as any
}

/**
 * 更新脚本配置文件
 */
export async function updateScriptConfig(config: BasConfigObject, xmlFilePath: string) {
  const xmlObj = await parseXmlFile(xmlFilePath)
  const model: Array<{
    Name: string
    Type: string
    Value: string
    Selected: string
  }> = xmlObj.BrowserAutomationStudioProject.ModelList.Model

  model.forEach((item) => {
    const key = item.Name
    const type = item.Type
    const valueKey = typeMap[type]
    item[valueKey] = config[key]
  })
  const builder = new xml2js.Builder()
  const xml = builder.buildObject(xmlObj)
  await fs.promises.writeFile(xmlFilePath, xml)
}

/**
 * 获取日志文件名称列表
 */
export function getLogFileNames(logDir: string) {
  if (!fs.existsSync(logDir)) {
    return []
  }
  const files = fs.readdirSync(logDir)
  return files.filter((file) => file.endsWith('.txt'))
}

/**
 * 获取最新的日志文件路径
 */
export function getLatestLogFilePath(logDir: string) {
  const logFiles = getLogFileNames(logDir)
  if (logFiles.length === 0) {
    return null
  }
  // 按文件修改时间排序，获取最新的文件
  logFiles.sort((a, b) => {
    const aStat = fs.statSync(path.join(logDir, a))
    const bStat = fs.statSync(path.join(logDir, b))
    return bStat.mtime.getTime() - aStat.mtime.getTime()
  })
  return path.join(logDir, logFiles[0])
}

/**
 * 解析自定义日志格式的函数
 * @param logLine - 单行日志字符串
 */
function parseCustomLogRobust(logLine: string):BasLog | null {
  if (!logLine || typeof logLine !== 'string') {
    return null
  }

  // 清理字符串
  const cleanLog = logLine.trim().replace(/\r$/, '')

  // 更灵活的正则，处理两种格式：
  // 1. 完整格式: ~~CUSTOM~LOG~~[status][color][id] [timestamp] Thread #...
  // 2. 简化格式: ~~CUSTOM~LOG~~[status][color]直接消息
  const regex =
    /~~CUSTOM~LOG~~\[(.)\]\[(\w+)\](?:\[(\d+)\])? ?(?:\[(\d{2}:\d{2}:\d{2})\])? ?(Thread #\d+ : .*|.*)/

  const match = cleanLog.match(regex)

  if (!match) {
    return null
  }

  const [, , color , , timestamp, messagePart] = match
  const colorMap = {
    'green': 'info',
    'red': 'error',
    'black': 'debug',
    'gray': 'warn'
  }

  // 检查是否是线程消息格式
  const threadRegex = /Thread #(\d+) : (.*)/
  const threadMatch = messagePart.match(threadRegex)

  if (threadMatch) {
    // 线程消息格式
    const [, , message] = threadMatch
    return {
      symbolMeaning: colorMap[color] || 'debug', // 日志类型
      time: timestamp || null, // 时间
      message: message // 消息
    }
  } else {
    // 直接消息格式（如第二行）
    return {
      symbolMeaning: colorMap[color] || 'debug', // 日志类型
      time: timestamp || null, // 时间
      message: messagePart // 消息
    }
  }
}

/**
 * 处理多行日志
 */
export async function handleMultiLineLog(logLines: string[]): Promise<BasLog[]> {
  const parsedLogs = logLines
    .map(parseCustomLogRobust)
    .filter((log): log is NonNullable<typeof log> => log !== null) // 使用类型谓词过滤 null 值
  return parsedLogs
}

/**
 * 监听日志文件，获取最新的日志
 */
export async function watchLogFile(logFile: string, callback: (logs: BasLog[]) => void) {
  // 获取当前日志文件的长度
  let currentLogLength = await fs.promises.readFile(logFile, 'utf-8').then((data) => data.length)

  const watcher = chokidar.watch(logFile, {
    persistent: true, // 持续监听
    ignoreInitial: true, // 忽略初始化时的 change 事件
    usePolling: true,
    interval: 1000,   // 轮询间隔（毫秒）
    alwaysStat: true, // 总是获取文件状态
    awaitWriteFinish: {
      stabilityThreshold: 500, // 稳定时间
      pollInterval: 100 // 轮询间隔
    }
  })

  watcher.on('change', async (filePath) => {
    const logContent = await fs.promises.readFile(filePath, 'utf-8')
    // 获取新增的日志
    const newLog = logContent.slice(currentLogLength)
    const logLines = newLog.split('\n')
    const logs = await handleMultiLineLog(logLines)
    callback(logs)
    currentLogLength = logContent.length
  })

  return () => {
    // 停止监听
    watcher.close()
  }
}


const errorMapFunction = {
  'Failed to get proxy ip': () => {
    return '获取代理IP失败'
  },
  'with HttpClinent': () => {
    return 'HttpClinent错误'
  },
  'Failed to start browser, not enough system resources.': () => {
    return '系统资源不足'
  },
  'Timeout during creating new process': () => {
    return '创建进程超时'
  }
}


export function handleError(message: string):string{
  const errorType = Object.keys(errorMapFunction).find(key => message.includes(key))
  if (errorType) {
    return errorMapFunction[errorType]()
  }
  return '未知错误'
}

import { getResourcesDir, getExecPath } from '@/utils/tools'
import BasConfig from './bas_config'
import { updateScriptConfig, getLatestLogFilePath, watchLogFile } from './tools'
import path from 'path'
import { ChildProcessWithoutNullStreams, spawn } from 'child_process'
import logger, { LoggerInfo } from '@/utils/logger'
import winManager from '@/utils/winManager'
import scheduledTask from '@/scheduledTask'
import mqttManager from '@/mqtt'
import fs from 'fs'

/**
 * BAS 管理器
 */
class BasManager {
  autoOkExecutablePath: string // BAS启动器路径
  autoOkChild: ChildProcessWithoutNullStreams | null = null
  basDirectory: string // BAS 文件目录
  basStartFileName: string = 'FastExecuteScript.exe' // BAS 启动文件名称
  basAppTitleName: string | null = null // BAS 窗口标题名称
  basScriptConfig: BasConfig // BAS 脚本配置
  closeWatchLog: (() => void) | null = null // 关闭日志监听
  logStatistics: {
    // 日志统计
    [key: string]: number
  } = {
    error: 0,
    warn: 0,
    waiting: 0,
    debug: 0,
    info: 0
  }
  errorLogsTypeStats: Map<string, number> = new Map() // 错误日志类型统计
  analysisLogsIntervalTimeout: number = 60 // 错误日志分析间隔 单位分钟
  currentSuccessCount: number = 0 // 当前成功次数
  _runState: 'running' | 'stopped' = 'stopped' // BAS 运行状态 running: 运行中 stopped: 停止中
  stateTimeoutId: NodeJS.Timeout | null = null // 状态超时ID

  constructor() {
    this.autoOkExecutablePath = getResourcesDir('./scripts/autoOk.exe')
    this.basDirectory = getResourcesDir('./engine')
    this.basScriptConfig = new BasConfig()
    this.analysisLogsIntervalTimeout = Number(import.meta.env.VITE_ANALYSIS_LOG_TIMING)
  }

  // 设置 BAS 运行状态
  setRunState(state: 'running' | 'stopped') {
    this.stateTimeoutId && clearTimeout(this.stateTimeoutId)
    if (state === 'running') {
      this.stateTimeoutId = setTimeout(() => {
        this._runState = 'stopped'
        winManager.sendWinMsg('main', 'script:status', {
          state: this._runState
        })
      }, 60000)
    }
    if (this._runState !== state) {
      this._runState = state
      winManager.sendWinMsg('main', 'script:status', {
        state: this._runState
      })
    }
  }

  // 更新配置
  async updateConfig() {
    await this.basScriptConfig.updateBasConfig()
    // 更新BAS配置文件
    const { basConfig, basTitle } = this.basScriptConfig.getBasConfig()
    if (!basConfig) {
      logger.error('BAS 配置缺失')
      return false
    }

    if (!basTitle) {
      logger.error('BAS 窗口标题名称缺失')
      return false
    }
    const xmlFilePath = path.resolve(this.basDirectory, 'Actual.xml')
    await updateScriptConfig(basConfig, xmlFilePath)
    this.basAppTitleName = basTitle
    return true
  }

  // 启动 BAS
  async start(): Promise<Boolean> {
    const isStart = await this.controlBas()

    if (isStart) {
      // 监听日志
      await this.listenBasLog()

      // 开启定时分析错误日志
      scheduledTask.addScheduledTask(
        'analysisErrorLogs',
        this.analysisLogsIntervalTimeout,
        this.analysisErrorLogs.bind(this)
      )

      this.setRunState('running')
    }
    return isStart
  }

  // 停止 BAS
  async stop() {
    // 停止日志监听
    if (this.closeWatchLog) {
      this.closeWatchLog()
    }
    // 设置运行状态为 stopped
    this.setRunState('stopped')
    const result = await this.controlBas(true)

    // 停止定时任务
    scheduledTask.removeScheduledTask('analysisErrorLogs')

    // 清除缓存
    await this.deleteCacheDir()

    return result
  }

  // 启动或停止 BAS false启动 true停止
  controlBas(isStop = false) {
    return new Promise<boolean>(async (resolve, reject) => {
      // 结束BAS启动器
      if (this.autoOkChild) {
        this.autoOkChild.kill()
        // 等待200毫秒
        await new Promise((resolve) => setTimeout(resolve, 200))
      }

      if (!this.basAppTitleName) {
        // 更新配置
        await this.basScriptConfig.updateBasConfig()

        // 更新BAS配置文件
        const { basTitle } = this.basScriptConfig.getBasConfig()

        if (!basTitle) {
          logger.error('BAS 窗口标题名称缺失')
          return reject(false)
        }

        this.basAppTitleName = basTitle
      }

      // 启动BAS
      this.autoOkChild = spawn(this.autoOkExecutablePath, [
        this.basStartFileName,
        this.basDirectory,
        this.basAppTitleName,
        String(isStop)
      ])

      // 进程结束时触发
      this.autoOkChild.on('close', (code) => {
        if (code === 0) {
          resolve(true)
        } else {
          logger.error(`BAS 启动失败，错误码：${code}`)
          reject(false)
        }
      })
    })
  }

  // 监听BAS日志信息
  async listenBasLog() {
    const logFilePath = getLatestLogFilePath(getExecPath('logs/log'))
    if (!logFilePath) {
      logger.error('未找到 BAS 日志文件')
      return
    }
    this.closeWatchLog = await watchLogFile(logFilePath, (newLogs) => {
      this.setRunState('running')
      newLogs.forEach((log) => {
        // 统计日志
        this.logStatistics[log.symbolMeaning]++
        // 统计错误日志类型
        if (log.symbolMeaning === 'error') {
          const errorType = log.message
          if (this.errorLogsTypeStats.has(errorType)) {
            this.errorLogsTypeStats.set(errorType, this.errorLogsTypeStats.get(errorType)! + 1)
          } else {
            this.errorLogsTypeStats.set(errorType, 1)
          }
        }

        // 发送日志给渲染进程
        const loginfo: LoggerInfo = {
          level: log.symbolMeaning,
          message: log.message,
          stats: {
            error: this.logStatistics.error,
            warn: this.logStatistics.warn,
            waiting: this.logStatistics.waiting,
            debug: this.logStatistics.debug,
            info: this.logStatistics.info
          }
        }

        winManager.sendLogMsg('main', loginfo)
      })
    })
  }

  // 错误日志分析
  async analysisErrorLogs() {
    // 当前成功次数等于总成功次数，则表示未正常运行
    if (!(this.currentSuccessCount < this.logStatistics.info)) {
      // 获取错误次数最多的前2条错误类型
      const errorLogsTypeStats = Array.from(this.errorLogsTypeStats)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 2)
      const errorObject = errorLogsTypeStats.reduce(
        (acc, cur) => {
          acc[cur[0]] = cur[1]
          return acc
        },
        {} as Record<string, number>
      )

      // 发送错误日志给MQTT
      mqttManager.publish('device/error', {
        message: '脚本运行异常',
        data: errorObject
      })
    }

    // 清空错误日志类型统计
    this.errorLogsTypeStats.clear()
  }

  // 删除缓存目录
  async deleteCacheDir() {
    // 等待5秒后删除缓存目录
    await new Promise((resolve) => setTimeout(resolve, 5000))

    try {
      const cacheDir = path.join(this.basDirectory, 'prof')

      // 检查目录是否存在
      if (!(await fs.promises.stat(cacheDir).catch(() => false))) {
        return
      }

      // 直接递归删除整个目录
      await fs.promises.rm(cacheDir, { recursive: true, force: true })

      logger.info('清空缓存目录成功')
    } catch (err:any) {
      logger.error('清空缓存目录失败', {
        message: err.message,
      })
    }
  }
}

export default new BasManager()

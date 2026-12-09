import type { BrowserData, BrowserManagerOptions, BrowserOptions, LoggerInfo } from '../types'
import {
  getRandomItem,
  getRandomNumber,
  secondToMillisecond,
  generateCommandParams,
  getWorkersPath
} from '../utils/tools'
import { BrowserLogger } from '../utils/logger'
import * as scripts from '../scripts'
import { ChildProcess, fork } from 'child_process'

/**
 * 浏览器环境管理
 */
class BrowserManager {
  options: BrowserManagerOptions | null // 配置
  browserData: BrowserData | null // 数据
  logger: BrowserLogger | null // 日志
  browser_workers: Map<string, ChildProcess> // 浏览器实例
  isClosing: boolean // 是否正在关闭
  scriptNames: string[]
  startTime: number | null = null // 启动时间
  constructor() {
    this.options = null
    this.browserData = null
    this.logger = null
    this.browser_workers = new Map()
    this.isClosing = false
    this.scriptNames = Object.keys(scripts)
  }

  /**
   * 更新选项和数据
   * @param options
   * @param data
   */
  updateOptions(options: BrowserManagerOptions, data: BrowserData) {
    this.options = options
    this.browserData = data
    this.logger = new BrowserLogger(data.callbackLogger)
  }

  /**
   * 校验选项和数据
   */
  checkOptionsAndData() {
    if (!this.options) {
      throw new Error('请先设置配置')
    }
    if (!this.browserData) {
      throw new Error('请先设置数据')
    }
  }

  /**
   * 启动
   */
  async start() {
    this.checkOptionsAndData()
    this.startTime = Date.now() // 开始时间

    for (let i = 0; i < this.options!.threadCount; i++) {
      // 间隔3-20秒启动一个浏览器
      // await new Promise((resolve) =>
      //   setTimeout(resolve, secondToMillisecond(getRandomNumber(3, 20)))
      // )

      this.runBrowser(`线程 ${i + 1}:`)
    }
  }

  /**
   * 关闭
   */
  async close() {
    this.isClosing = true
    this.logger?.deactivate()
    this.browser_workers.forEach((worker) => {
      worker.kill()
    })
  }

  /**
   * 运行浏览器
   */
  async runBrowser(bid: string) {
    // 线程数量超过时，则不运行
    if (this.browser_workers.size >= this.options!.threadCount) {
      return
    }

    // 间隔3-20秒启动一个浏览器
    await new Promise((resolve) => setTimeout(resolve, secondToMillisecond(getRandomNumber(3, 20))))

    const videoUrl = getRandomItem(this.browserData!.videoList)
    const proxyUrl = getRandomItem(this.browserData!.proxyList)
    const refererUrl = getRandomItem(this.browserData!.refererList)

    const browserArgs = generateCommandParams({
      videoUrl,
      proxyUrl,
      refererUrl,
      minViewingDuration: this.options?.minViewingDuration,
      maxViewingDuration: this.options?.maxViewingDuration,
      adsSuccessRate: this.options!.adsSuccessRate,
      browserId: bid,
      platform: this.options!.platform,
      chromiumPath: this.options?.chromiumPath,
      headless: this.options?.headless,
      pageLoading: this.options?.pageLoading
    } as BrowserOptions)

    const browser_worker = fork(getWorkersPath(), browserArgs)

    browser_worker.on('message', (...args: any[]) => {
      try {
        const message = args[0] as LoggerInfo
        this.logger?.[message.level](message.message, message.meta)
      } catch (error) {
        console.log(...args)
      }
    })

    // 监听子进程退出事件
    browser_worker.on('exit', () => {
      this.browser_workers.delete(bid)
      this.runBrowser(bid)
    })

    this.browser_workers.set(bid, browser_worker)
  }
}

export default new BrowserManager()

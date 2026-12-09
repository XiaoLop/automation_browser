import fs from 'fs'
import path from 'path'
import os from 'os'
import { is } from '@electron-toolkit/utils'
import { app } from 'electron'
import AutoLaunch from 'auto-launch'
import logger from './logger'
import crypto from 'crypto'
import { ScriptConfigBrowserType, ScriptConfigBasType } from '@/types/browserManager'

/**
 * 读取文件内容转为列表
 * @param {string} filePath 文件路径
 */
export async function readFileToList(filePath: string) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`文件 ${filePath} 不存在`)
  }
  return await fs.promises.readFile(filePath, 'utf-8').then((data) =>
    data
      .split('\n')
      .map((item) => item.replace('\r', ''))
      .filter((item) => item.trim() !== '')
  )
}

/**
 * 返回列表的随机元素
 * @param {Array} list 列表
 */
export function getRandomItem(list: any[]) {
  return list[Math.floor(Math.random() * list.length)]
}

/**
 * 获取当前运行目录中的文件路径, 不传参则返回当前运行目录
 * @param filePath
 */
export function getExecPath(filePath?: string) {
  return path.join(is.dev ? process.cwd() : path.dirname(process.execPath), filePath || '')
}

/**
 * 获取当前运行目录中的文件路径, 不传参则返回当前运行目录
 * @param filePath
 */
export function getExecPath(filePath?: string) {
  return path.join(is.dev ? process.cwd() : path.dirname(process.execPath), filePath || '')
}

/**
 * 获取静态资源目录
 */
export function getResourcesDir(filePath: string) {
  if (is.dev) {
    // 开发环境返回当前目录下的resources目录
    return path.join(process.cwd(), 'resources', filePath)
  }
  // 生成环境返回当前目录下的resources目录
  return path.join(path.dirname(process.execPath), './resources', filePath)
}

/**
 * 生成hash
 */
export function generateHash(str: string) {
  return crypto.createHash('md5').update(str).digest('hex')
}

/**
 * 获取缓存目录
 */
export function getCacheDir() {
  let cacheDir: string
  if (is.dev) {
    // 开发环境返回当前目录下的cache目录
    cacheDir = path.join(process.cwd(), 'cache')
  } else {
    // 运行环境返回当前目录下的cache目录
    cacheDir = path.join(path.dirname(process.execPath), './cache')
  }

  // 判断文件夹是否存在，不存在则创建
  if (!fs.existsSync(cacheDir)) {
    fs.mkdirSync(cacheDir)
  }
  return cacheDir
}

/**
 * 获取脚本配置
 */
export async function getConfig(): Promise<ScriptConfigBrowserType | ScriptConfigBasType | null> {
  const configPath = path.join(getCacheDir(), './config.json')

  // 文件不存在创建
  if (!fs.existsSync(configPath)) {
    await fs.promises.writeFile(configPath, JSON.stringify({}))
  }

  const configFile = await fs.promises.readFile(configPath)
  return configFile.toString() ? JSON.parse(configFile.toString()) : null
}

/**
 * 设置脚本配置
 */
export async function setConfig(config: Record<string, any>) {
  await fs.promises.writeFile(path.join(getCacheDir(), './config.json'), JSON.stringify(config))
}

/**
 * 获取外部资源路径
 * @param filePath 文件路径
 * @returns
 */
export function getExternalResourcesPath(filePath: string) {
  if (app.isPackaged) {
    // 打包后
    return path.join(process.resourcesPath, filePath)
  }

  // 开发环境
  return path.join(app.getAppPath(), '../../resources', filePath)
}

/**
 * 设置应用开机自启动
 * @param enable 是否启用自启动，默认为true
 */
export function setupAutoLaunch(enable: boolean = true) {
  const autoLauncher = new AutoLaunch({
    name: app.getName()
  })

  if (enable) {
    autoLauncher
      .isEnabled()
      .then((isEnabled) => {
        if (!isEnabled) {
          autoLauncher
            .enable()
            .then(() => logger.info('已启用自启动'))
            .catch((err) =>
              logger.error('启用自启动失败:', {
                message: err.message
              })
            )
        } else {
          logger.info('自启动已经启用')
        }
      })
      .catch((err) => logger.error('检查自启动状态失败:', { message: err.message }))
  } else {
    autoLauncher
      .isEnabled()
      .then((isEnabled) => {
        if (isEnabled) {
          autoLauncher
            .disable()
            .then(() => logger.info('已禁用自启动'))
            .catch((err) => logger.error('禁用自启动失败:', { message: err.message }))
        } else {
          logger.info('自启动已经禁用')
        }
      })
      .catch((err) => logger.error('检查自启动状态失败:', err))
  }
}

/**
 * 获取当前设备MAC地址
 */
export function getMacAddress() {
  const interfaces = os.networkInterfaces()

  for (const interfaceName in interfaces) {
    const iface = interfaces[interfaceName]?.find(
      (iface) => !iface.internal && iface.mac && iface.mac !== '00:00:00:00:00:00'
    )

    if (iface) return iface.mac
  }

  throw new Error('无法获取MAC地址')
}

/**
 * 获取当前设备主机名
 */
export function getHostName() {
  return os.hostname()
}

/**
 * 下载文件（带重试）
 * @param url 下载地址
 * @param filePath 保存路径
 * @param maxRetries 最大重试次数（默认 3）
 * @param retryDelay 每次重试间隔 ms（默认 1000）
 */
export async function downloadFile(
  url: string,
  filePath: string,
  maxRetries = 3,
  retryDelay = 3000
) {
  let attempt = 0

  while (attempt <= maxRetries) {
    try {
      const response = await fetch(url)

      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`)
      }

      const buffer = await response.arrayBuffer()
      await fs.promises.writeFile(filePath, Buffer.from(buffer))

      return // 成功直接返回
    } catch (error) {
      attempt++

      if (attempt > maxRetries) {
        throw new Error(
          `Download failed after ${maxRetries} retries: ${(error as Error).message}`
        )
      }

      // 等待后重试
      await new Promise((resolve) => setTimeout(resolve, retryDelay))
    }
  }
}

/**
 * 并发处理任务
 * @param tasks 任务列表，每个任务是一个返回 Promise 的函数
 * @param concurrency 并发数量
 * @returns 所有任务的结果数组
 */
export async function concurrentTasks<T>(
  tasks: (() => Promise<T>)[],
  concurrency: number = 3
): Promise<T[]> {
  const results: T[] = new Array(tasks.length)
  const executing: Promise<void>[] = []
  let taskIndex = 0

  async function runTask(index: number, task: () => Promise<T>): Promise<void> {
    try {
      const result = await task()
      results[index] = result
    } catch (error) {
      results[index] = error as T
    }
  }

  const run = (): Promise<void> | undefined => {
    if (taskIndex >= tasks.length) {
      return undefined
    }
    const currentIndex = taskIndex++
    return runTask(currentIndex, tasks[currentIndex]!)
  }

  // 启动初始批次的任务
  for (let i = 0; i < Math.min(concurrency, tasks.length); i++) {
    const promise = run()
    if (promise) {
      executing.push(promise)
    }
  }

  // 处理剩余任务
  while (taskIndex < tasks.length) {
    await Promise.race(executing) // 等待执行中的任务完成
    // 移除已完成的 promise
    const completedIndex = executing.findIndex(
      (p) => (p as any).status === 'fulfilled' || (p as any).status === 'rejected'
    )
    if (completedIndex !== -1) {
      executing.splice(completedIndex, 1)
    }
    // 添加新任务
    const promise = run()
    if (promise) {
      executing.push(promise)
    }
  }

  // 等待所有剩余任务完成
  await Promise.all(executing)

  return results
}

/**
 * 并发处理任务
 * @param tasks 任务列表，每个任务是一个返回 Promise 的函数
 * @param concurrency 并发数量
 * @returns 所有任务的结果数组
 */
export async function concurrentTasks<T>(
  tasks: (() => Promise<T>)[],
  concurrency: number = 3
): Promise<T[]> {
  const results: T[] = new Array(tasks.length)
  const executing: Promise<void>[] = []
  let taskIndex = 0

  async function runTask(index: number, task: () => Promise<T>): Promise<void> {
    try {
      const result = await task()
      results[index] = result
    } catch (error) {
      results[index] = error as T
    }
  }

  const run = (): Promise<void> | undefined => {
    if (taskIndex >= tasks.length) {
      return undefined
    }
    const currentIndex = taskIndex++
    return runTask(currentIndex, tasks[currentIndex]!)
  }

  // 启动初始批次的任务
  for (let i = 0; i < Math.min(concurrency, tasks.length); i++) {
    const promise = run()
    if (promise) {
      executing.push(promise)
    }
  }

  // 处理剩余任务
  while (taskIndex < tasks.length) {
    await Promise.race(executing) // 等待执行中的任务完成
    // 移除已完成的 promise
    const completedIndex = executing.findIndex(
      (p) => (p as any).status === 'fulfilled' || (p as any).status === 'rejected'
    )
    if (completedIndex !== -1) {
      executing.splice(completedIndex, 1)
    }
    // 添加新任务
    const promise = run()
    if (promise) {
      executing.push(promise)
    }
  }

  // 等待所有剩余任务完成
  await Promise.all(executing)

  return results
}

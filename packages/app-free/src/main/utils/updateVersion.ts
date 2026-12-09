import logger from './logger'
import scheduledTask from '../scheduledTask'
import axios from 'axios'
import yaml from 'js-yaml'
import { app } from 'electron'
import { getCacheDir, downloadFile, concurrentTasks, getResourcesDir } from '@/utils/tools'
import path from 'path'
import fs from 'fs'
import crypto from 'crypto'
import { spawn } from 'child_process'
import { pipeline } from 'stream/promises'

type YmlResponse = {
  version: string
  path: string
  files: {
    url: string
    sha512: string
    size: number
  }[]
  sha512: string
  releaseDate: string
  slices: string[]
}

class UpdateVersion {
  updateStatus: number
  updateUrl: string // 更新包地址
  // 开发环境是否检查更新
  checkForUpdatesInDevelopment: boolean = false
  // 更新器路径
  updaterPath: string = getResourcesDir('./scripts/updater.exe')

  constructor() {
    this.updateStatus = 0 // 0: 未检测到新版本 1: 检测到新版本
    this.updateUrl = import.meta.env.VITE_UPDATE_URL
    this.init()
  }

  init() {
    this.checkForUpdatesScheduled()
  }

  // 下载更新包
  async downloadPackage(sliceNames: string[], ymlData: YmlResponse) {
    const cacheDir = getCacheDir()
    const sliceDir = path.join(cacheDir, './slices')
    // 创建切片目录
    if (!fs.existsSync(sliceDir)) {
      fs.mkdirSync(sliceDir)
    }
    try {
      let count = 0
      // 并发下载切片 限制5个
      await concurrentTasks(
        sliceNames.map((sliceName) => {
          return async () => {
            try {
              const downloadUrl = `${this.updateUrl}/slices/${sliceName}`
              await downloadFile(downloadUrl, path.join(sliceDir, sliceName))
              count++
              logger.debug(`成功下载第${count}切片, 总切片个数：${sliceNames.length}`)
            } catch (error: any) {
              throw new Error(error.message)
            }
          }
        }),
        5
      )

      logger.info('下载更新包切片成功')

      // 合并切片
      const packagePath = path.join(app.getPath('userData'), ymlData.path)
      // 先清空文件
      await fs.promises.writeFile(packagePath, '')

      for (const sliceName of ymlData.slices) {
        const slicePath = path.join(sliceDir, sliceName)

        await pipeline(
          fs.createReadStream(slicePath),
          fs.createWriteStream(packagePath, { flags: 'a' }) // 关键
        )
      }

      // 校验文件大小
      const stat = fs.statSync(packagePath)
      if (stat.size !== ymlData.files[0].size) {
        throw new Error('文件大小不一致')
      }

      // 校验hash
      const hash = crypto.createHash('sha512')
      hash.update(fs.readFileSync(packagePath))
      if (hash.digest('base64') !== ymlData.sha512) {
        throw new Error('文件hash不一致')
      }

      // 安装更新包
      this.installPackage(packagePath)
    } catch (error: any) {
      logger.error('下载更新包失败', {
        message: error.message
      })
      this.updateStatus = 0
    } finally {
      // 删除切片目录
      if (fs.existsSync(sliceDir)) {
        fs.rmSync(sliceDir, { recursive: true })
      }
    }
  }

  // 安装更新包
  async installPackage(packagePath: string) {
    try {
      const updaterExePath = path.join(app.getPath('userData'), 'Auto-updater.exe')
      fs.copyFileSync(this.updaterPath, updaterExePath)

      logger.info('安装更新包', {
        packagePath,
        appName: app.getName()
      })
      // 启动更新器
      const child = spawn(updaterExePath, [packagePath, `"${app.getName()}"`], {
        detached: true,
        stdio: 'ignore'
      })

      child.unref()

      // 退出应用
      app.quit()
    } catch (error: any) {
      logger.error('安装更新包失败', {
        message: error.message
      })
      this.updateStatus = 0
    }
  }

  // 检查更新
  async checkForUpdates() {
    // 如果有正在下载的更新，则不检查
    if (this.updateStatus === 1) {
      return
    }
    try {
      const ymlResponse = await axios.get(this.updateUrl + '/latest.yml')
      const ymlData = yaml.load(ymlResponse.data) as YmlResponse
      // 检查到有新版本
      if (ymlData.version !== app.getVersion()) {
        logger.debug('检查更新成功', {
          message: '有新版本'
        })
        this.updateStatus = 1
        this.downloadPackage(ymlData.slices, ymlData)
      } else {
        logger.debug('检查更新成功', {
          message: '当前版本为最新版本'
        })
      }
    } catch (error: any) {
      logger.error('检查更新失败', {
        message: error.message
      })
      this.updateStatus = 0
    }
  }

  /**
   * 定时检查更新
   */
  async checkForUpdatesScheduled() {
    logger.debug('开始定时检查更新')
    scheduledTask.addScheduledTask(
      'checkForUpdatesScheduled',
      Number(import.meta.env.VITE_CHECK_UPDATE_TIMING),
      this.checkForUpdates.bind(this)
    )
  }
}

export default new UpdateVersion()

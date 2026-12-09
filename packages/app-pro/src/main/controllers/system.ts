import { BrowserWindow, dialog, IpcMainInvokeEvent } from 'electron'
import { ScriptConfig } from '@automation/core'
import IpcMainBaseController from '../utils/IpcControllers'
import { browserManager } from '@automation/core'
import type { LoggerInfo } from '@automation/core'
import { getExternalResourcesPath, getConfig, setConfig, readFileToList } from '../utils/tools'
import logger from '@/utils/logger'

class SystemController extends IpcMainBaseController {
  win: BrowserWindow
  constructor(win: BrowserWindow) {
    super('system')
    this.win = win
  }

  /**
   * 启动脚本
   * @param config
   */
  async startScript(_: IpcMainInvokeEvent, config: ScriptConfig) {
    try {
      // 保存配置
      await setConfig(config)

      const videoList = await readFileToList(config.videoPath)
      const proxyList = await readFileToList(config.proxyPath)
      const refererList = await readFileToList(config.refererPath)

      // 发送给渲染进程的回调函数
      const callbackLogger = (info: LoggerInfo) => {
        try {
          logger[info.level](info.message, info.meta)
          this.win.webContents.send(this.getChannleName('logger'), JSON.stringify(info))
        } catch (err) {
          // 防止 logger 本身导致崩溃
          logger.error('Logger send failed:', err)
        }
      }

      const newConfig = {
        ...config,
        chromiumPath: getExternalResourcesPath('chromium/chrome.exe')
      }

      browserManager.updateOptions(newConfig, {
        videoList,
        proxyList,
        refererList,
        callbackLogger
      })

      browserManager.start()

      return {
        code: 200,
        message: '启动成功',
        data: null
      }
    } catch (error: any) {
      return {
        code: 500,
        message: error.message,
        data: null
      }
    }
  }

  /**
   * 打开系统文件 返回文件路径
   */
  async openSystemFile() {
    try {
      const result = await dialog.showOpenDialog({
        properties: ['openFile']
      })
      return {
        code: 200,
        message: '成功',
        data: result.filePaths[0]
      }
    } catch (error: any) {
      return {
        code: 500,
        message: error.message,
        data: null
      }
    }
  }

  /**
   * 获取配置
   */
  async getConfig() {
    try {
      const config = await getConfig()
      return {
        code: 200,
        message: '成功',
        data: config
      }
    } catch (error: any) {
      return {
        code: 500,
        message: error.message,
        data: null
      }
    }
  }
  /**
   * 获取所有脚本名称
   */
  async getScripts() {
    try {
      const scriptNames = browserManager.scriptNames
      return {
        code: 200,
        message: '成功',
        data: scriptNames
      }
    } catch (error: any) {
      return {
        code: 500,
        message: error.message,
        data: null
      }
    }
  }

  /**
   * 停止脚本
   */
  async stopScript() {
    try {
      await browserManager.close()
      return {
        code: 200,
        message: '成功',
        data: null
      }
    } catch (error: any) {
      return {
        code: 500,
        message: error.message,
        data: null
      }
    }
  }
}

export default SystemController

import IpcMainBaseController from '../utils/IpcControllers'
import mqttService from '@/mqtt'
import {
  getMacAddress,
  getHostName
} from '../utils/tools'
import winManager from '@/utils/winManager'
import { app } from 'electron'

class SystemController extends IpcMainBaseController {
  constructor() {
    super('system')
  }
  /**
   * 初始化设备
   */
  async initDevice(){
    try {

      // 监听设备状态
      mqttService.onStatus(status => {
        winManager.sendWinMsg('main','device:status', {
          status: status
        })
      })

      return {
        code: 200,
        message: '成功',
        data: {
          mac: getMacAddress(), // MAC地址
          status: mqttService.status, // 设备状态
          hostName: getHostName()
        }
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
   * 获取设备版本
   */
  async getVersion(): Promise<{
    code: number;
    message: string;
    data: {
      version: string;
    } | null;
  }> {
    try {
      return {
        code: 200,
        message: '成功',
        data: {
          version: app.getVersion()
        }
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

import axios from 'axios'
import type { AxiosInstance } from 'axios'
import DeviceFingerprint from '@/utils/DeviceFingerprint'
import { getMacAddress } from '@/utils/tools'
import logger from '../utils/logger'

class ApiServices {
  api: AxiosInstance
  deviceFingerprint: DeviceFingerprint
  constructor() {
    this.api = axios.create({
      baseURL: import.meta.env.VITE_HOST
    })
    this.deviceFingerprint = new DeviceFingerprint()
  }

  // 检查设备状态
  async checkDeviceStatus() {
    const fingerprint = await this.deviceFingerprint.generateDeviceId()
    const macAddress = getMacAddress()

    const response = await this.api.post('/x86/szymX86Host/activate', {
      deviceFingerprint: fingerprint,
      macAddress: macAddress
    })

    // 200：正常 404：未录入MAC地址 409：设备指纹不匹配
    switch (response.data.code) {
      case 200:
        break
      case 404:
        logger.error('未录入MAC地址')
        throw new Error('404')
      case 409:
        logger.error('设备指纹不匹配')
        throw new Error('409')
      default:
        logger.error('未知错误')
        throw new Error('500')
    }
  }

  // 获取脚本配置
  async getScriptConfig<T>(macAddress: string): Promise<{
    code: number
    data: T
    message: string
  }> {
    const result = await this.api.get('/x86/szymX86Host/getHostScriptConfig', {
      params: {
        macAddress
      }
    })

    if (result.data.code !== 200) {
      throw new Error(result.data.message)
    }

    return result.data
  }
}

export default new ApiServices()

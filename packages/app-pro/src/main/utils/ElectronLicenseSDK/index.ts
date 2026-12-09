// index.js
import logger from '../logger.js'
import LicenseManager from './Core/LicenseManager.js'
/**
 * ElectronLicenseSDK - Electron应用许可证管理SDK
 *
 * 主要功能：
 * - 许可证激活和验证
 * - 设备指纹生成
 * - 本地许可证存储
 * - 网络API通信
 *
 * @module ElectronLicenseSDK
 */

/**
 * 初始化许可证管理器
 */
async function initialize(): Promise<boolean> {
  try {
    const config = {
      apiBaseUrl: import.meta.env.VITE_BASE_URL,
      appVersion: '1.0.0',
      licenseKey: import.meta.env.VITE_LICENSE_KEY,
      checkInterval: 60 * 1000,
      offlineGracePeriod: 60 * 1000 * 60 * 24 * 7
    }
    const licenseManager = new LicenseManager(config)

    // 初始化
    await licenseManager.initialize()

    // 验证许可证
    const result = await licenseManager.verifyLicense()
    return result.valid
  } catch (error: any) {
    logger.error('初始化许可证管理器失败', {
      message: error.message
    })
    // 可能验证失败，但允许程序继续运行
    return true
  }
}

export default initialize

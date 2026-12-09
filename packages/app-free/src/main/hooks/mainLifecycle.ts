import updateVersion from '@/utils/updateVersion'
import apiService from '@/api'
import scheduledTask from '@/scheduledTask'
import mqttService from '@/mqtt'
import basManager from '@/basManager'
import logger from '@/utils/logger'
import mihomo from '@/mihomo'
import { browserManager } from '@automation/core'
import { app } from 'electron'

/**
 * app初始化
 */
export async function init() {
  logger.debug('初始化应用')
  await apiService.checkDeviceStatus() // 检查设备状态
  logger.debug('检查设备状态完成')
  mqttService.connect() // 连接MQTT
  logger.debug('连接MQTT完成')
  // 发送设备上线消息
  mqttService.publish('device/online', {
    version: app.getVersion() || null // 版本号
  })
  scheduledTask.init() // 初始化定时任务
  logger.debug('初始化定时任务完成')

  try {
    await mihomo.start() // 启动VPN
    if (await basManager.updateConfig()) {
      const state = await basManager.start() // 启动BAS
      if (state) {
        logger.info('BAS启动成功')
      } else {
        logger.error('BAS启动失败')
      }
    } else {
      logger.error('启动BAS失败, 配置不完整')
    }
  } catch (error: any) {
    logger.error('启动服务失败', {
      message: error.message
    })
  }

  await updateVersion.checkForUpdates() // 检查更新
}

/**
 * app退出
 */
export async function exit() {
  logger.debug('退出应用')
  // 浏览器管理器关闭
  if (browserManager) {
    logger.debug('关闭浏览器管理器')
    browserManager.close()
  }
  logger.debug('关闭mihomo')
  await mihomo.stop()
  logger.debug('关闭BAS')
  await basManager.stop()
}

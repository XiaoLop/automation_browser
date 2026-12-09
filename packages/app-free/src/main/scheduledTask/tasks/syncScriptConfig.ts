import apiService from '@/api'
import {
  getMacAddress,
  getConfig,
  setConfig,
  generateHash,
  downloadFile,
  getCacheDir
} from '@/utils/tools'
import { ScriptConfigBas } from '../schema/ScriptConfig'
import { responsePublish } from '@/mqtt/publish'
import { ScriptConfigBrowserType } from '@/types/browserManager'
import mihomoService from '@/mihomo'
import path from 'path'
import fs from 'fs'
import logger from '@/utils/logger'
import basManager from '@/basManager'

/**
 * 同步脚本配置
 */
export default async function syncScriptConfig() {
  // 获取脚本配置
  try {
    // 1. 对数据进行校验，如果格式错误则发送失败消息
    const result = await apiService.getScriptConfig<ScriptConfigBrowserType>(getMacAddress())
    const versionResult = ScriptConfigBas.safeParse(result.data)
    if (!versionResult.success) {
      logger.error('脚本配置数据格式错误:', {
        data: result.data,
        error: versionResult.error.issues.map((issue) => issue.message)
      })
      return await responsePublish('FAILED', '脚本配置数据格式错误', { error: versionResult.error })
    }

    /**  比对配置  */
    // 1. 获取当前配置
    const currentConfig = await getConfig()
    const newConfig = versionResult.data
    // 对比配置的hash值，如果相同则不更新
    const currentConfigHash = generateHash(JSON.stringify(currentConfig))
    const newConfigHash = generateHash(JSON.stringify(newConfig))
    if (currentConfigHash === newConfigHash) {
      logger.debug('配置相同, 不需要更新')
      return
    }

    // 2. 配置不相同, 覆盖当前配置
    logger.debug('配置不相同, 覆盖当前配置')
    await setConfig(versionResult.data)

    // 3. 更新指纹文件和来源文件
    if (currentConfig?.fingerprint?.version !== newConfig.fingerprint.version) {
      // 下载指纹文件
      logger.debug('下载指纹文件', {
        downloadUrl: newConfig.fingerprint.downloadUrl
      })
      await downloadFile(
        newConfig.fingerprint.downloadUrl,
        path.join(getCacheDir(), 'fingerprint.txt')
      )
    }

    if (currentConfig?.websiteSource?.version !== newConfig.websiteSource.version) {
      // 下载网站来源文件
      logger.debug('下载网站来源文件', {
        downloadUrl: newConfig.websiteSource.downloadUrl
      })
      await downloadFile(
        newConfig.websiteSource.downloadUrl,
        path.join(getCacheDir(), 'websiteSource.txt')
      )
    }

    // 4. 更新代理和视频文件
    await fs.promises.writeFile(
      path.join(getCacheDir(), 'videoList.txt'),
      newConfig.videoList.join('\n')
    )
    await fs.promises.writeFile(
      path.join(getCacheDir(), 'proxyList.txt'),
      newConfig.proxyList.join('\n')
    )

    // 5. 更新vpn配置
    await mihomoService.updateNode([newConfig.vpn.vpnLink], newConfig.vpn.domainWhitelist)
  } catch (error: any) {
    return await responsePublish('FAILED', '更新脚本配置失败', { error: error.message })
  }

  try {
    // 7. 重启服务
    if (await basManager.updateConfig()) {
      await mihomoService.stop()
      await new Promise((resolve) => setTimeout(resolve, 2000))
      await basManager.stop()
      await new Promise((resolve) => setTimeout(resolve, 2000))
      await mihomoService.start()
      await new Promise((resolve) => setTimeout(resolve, 2000))
      await basManager.start()
      logger.info('脚本启动成功')
    }
  } catch (error: any) {
    logger.error('重启服务失败', {
      error: error.message
    })

    await responsePublish('FAILED', '重启服务失败', { error: error.message })
  }
}

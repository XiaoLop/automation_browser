import { parseCommandParams } from '../utils/tools'
import { createBrowserEnv } from '../utils/createEnv'
import * as scripts from '../scripts'
import { logger } from './tools'

/**
 * 1. 创建代理服务
 * 2. 创建浏览器环境
 * 3. 执行对应脚本
 *
 */

/**
 * 1. 获取启动参数
 * 2. 配置环境
 */

type ScriptName = keyof typeof scripts

async function main() {
  // 获取启动参数
  const args = process.argv.slice(2)
  const options: any = parseCommandParams(args)

  try {
    const browser = await createBrowserEnv({
      browserId: options.browserId,
      proxy: options.proxyUrl,
      chromiumPath: options.chromiumPath,
      headless: options.headless === 'true'? true : false,
      onDisconnected: () => {
        console.log('Browser disconnected')
        process.exit(1)
      }
    })

    const context = await browser.newContext()

    await scripts[options.platform as ScriptName](
      context,
      {
        browserId: options.browserId,
        videoUrl: options.videoUrl,
        refererUrl: options.refererUrl,
        minViewingDuration: options.minViewingDuration,
        maxViewingDuration: options.maxViewingDuration,
        adsSuccessRate: options.adsSuccessRate,
        pageLoading: options.pageLoading
      },
      logger
    )

    browser.close()
  } catch (error: any) {
    logger.error(options.browserId+error.message)
    process.exit(1)
  }
}

main()

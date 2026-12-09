import fs from 'fs'
import { chromium } from 'playwright'
import { generateRandomSeed, convertProxyFormat, getTimezone, generateBrowserVersion } from '../utils/tools'
import ProxyService from '../utils/ProxyService'
import { logger } from '../workers/tools'

type BrowserOptions = {
  browserId: string
  proxy: string
  chromiumPath: string
  headless: boolean
  onDisconnected?: (browserId: string) => void
}

/**
 * 创建浏览器环境
 * @param options
 */
export async function createBrowserEnv(options: BrowserOptions) {
  if (!fs.existsSync(options.chromiumPath)) {
    throw new Error(`浏览器启动路径 ${options.chromiumPath} 不存在`)
  }

  if (!options.proxy) {
    throw new Error(`代理地址不能为空`)
  }

  const upstreamProxyUrl = convertProxyFormat(options.proxy)
  // 创建代理服务
  const proxyService = new ProxyService({
    prepareRequestFunction() {
      return {
        upstreamProxyUrl
      }
    }
  })

  // 启动代理服务
  const proxyInfo = await proxyService.start()


  const browser = await chromium.launch({
    executablePath: options.chromiumPath,
    headless: options.headless,
    args: [
      `--fingerprint=${generateRandomSeed()}`,
      `--proxy-server=${proxyInfo.url}`,
      `--lang=en-US`,
      `--timezone=America/New_York`,
      `--fingerprint-brand=Chrome`,
      `--fingerprint-brand-version=${generateBrowserVersion()}`,

      `--disable-spoofing=gpu`,
    ],
    ignoreDefaultArgs: [
      '--enable-automation',
      '--no-sandbox',
      '--disable-web-security',
      '--disable-blink-features=AutomationControlled'
    ]
  })

  browser.on('disconnected', () => {
    try {
      // 关闭代理服务
      proxyService.stop()
      // 触发浏览器关闭回调
      options.onDisconnected && options.onDisconnected(options.browserId)
    } catch (error: any) {
      logger.error(error.message)
    }
  })

  return browser
}

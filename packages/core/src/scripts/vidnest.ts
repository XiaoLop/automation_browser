import type { BrowserContext } from 'playwright'
import { getRandomNumber, secondToMillisecond } from '../utils/tools'
import type { Config, Logger } from '../types'

const play_selector =
  '#vplayer > div.jw-wrapper.jw-reset > div.jw-controls.jw-reset > div.jw-display.jw-reset > div > div > div.jw-display-icon-container.jw-display-icon-display.jw-reset > div'

async function main(context: BrowserContext, config: Config, logger: Logger) {
  const { browserId, videoUrl, pageLoading } = config

  const page = await context.newPage()

  logger.debug(`[${browserId}] 正在访问视频 ${videoUrl}`)
  // 访问视频
  await page.goto(videoUrl, {
    timeout: secondToMillisecond(pageLoading)
  })

  const random = getRandomNumber(1, 5)

  for (let i = 0; i < random; i++) {
    // 随机等待5 - 10秒
    await page.waitForTimeout(secondToMillisecond(getRandomNumber(10, 20)))

    logger.debug(`${browserId} 点击播放按钮`)
    // 点击播放按钮
    await page
      .frameLocator('body > main > section > div > div > div.video-player.mb-4 > div > iframe')
      .locator(play_selector)
      .click({
        force: true
      })

    const rate = getRandomNumber(1, 100)

    if (rate <= config.adsSuccessRate) {
      // 等待页面加载完成
      logger.debug(`${browserId} 等待广告加载完成`)
      await page.waitForLoadState('load', {
        timeout: secondToMillisecond(pageLoading)
      })
      logger.debug(`${browserId} 广告加载完成`)
    }

    // 随机等待3 - 30秒
    await new Promise((resolve) => setTimeout(resolve, secondToMillisecond(getRandomNumber(3, 30))))

    // 关闭多余的页面
    logger.debug(`${browserId} 关闭多余的页面`)
    const pages = context.pages()
    for (const page of pages) {
      if (page.url() !== videoUrl) {
        await page.close()
      }
    }
  }

  // 按空格键
  await page.keyboard.press(' ')

  logger.debug(`[${browserId}] 播放视频`)
  // 观看视频
  await page.waitForTimeout(
    secondToMillisecond(getRandomNumber(config.minViewingDuration, config.maxViewingDuration))
  )
  logger.info(`[${browserId}] 观看视频完成`)

}

export default main

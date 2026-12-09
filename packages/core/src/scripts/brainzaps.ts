import type { BrowserContext } from 'playwright'
import { getRandomNumber, secondToMillisecond } from '../utils/tools'
import type { Config, Logger } from '../types'

// 播放按钮
const playSelector = `#vjsplayer > button.vjs-big-play-button`
// 是否播放
const isPlaySelector =
  '#vjsplayer > div.vjs-control-bar > button.vjs-play-control[title="Play Video"]'

async function main(context: BrowserContext, config: Config, logger: Logger) {
  const { browserId, videoUrl, pageLoading, minViewingDuration, maxViewingDuration } = config

  const page = await context.newPage()

  logger.debug(`${browserId} 正在访问视频 ${videoUrl}`)

  await page.goto(videoUrl, {
    timeout: secondToMillisecond(pageLoading)
  })

  await page.waitForTimeout(secondToMillisecond(getRandomNumber(2, 5)))

  for (let i = 0; i < 20; i++) {

    // 等待按钮出现
    await page.waitForSelector(playSelector, {
      timeout: secondToMillisecond(pageLoading)
    })
    // 点击播放按钮
    await page.locator(playSelector).click({ force: true })

    // 等待
    await page.waitForTimeout(secondToMillisecond(getRandomNumber(2, 5)))

    const rate = getRandomNumber(1, 100)

    if (rate <= 3) {
      // 等待页面加载完成
      logger.debug(`${browserId} 等待广告加载完成`)
      await page.waitForLoadState('load', {
        timeout: secondToMillisecond(pageLoading)
      })
      await page.waitForTimeout(secondToMillisecond(getRandomNumber(5, 20)))
      logger.debug(`${browserId} 广告加载完成`)
    }

    logger.debug(`${browserId} 关闭广告`)
    const pages = context.pages()
    for (const page of pages) {
      if (page.url() !== videoUrl) {
        await page.close()
      }
    }

    // 回到视频页面
    await page.bringToFront()

    if (await page.locator(isPlaySelector).isVisible()) {
      logger.debug(`${browserId} 视频未播放`)
    } else {
      logger.debug(`${browserId} 开始观看视频`)
      await page.waitForTimeout(
        secondToMillisecond(getRandomNumber(minViewingDuration, maxViewingDuration))
      )
      logger.info(`${browserId} 观看完成`)
      break
    }
  }

  logger.error(`${browserId} 观看失败`)
}

export default main

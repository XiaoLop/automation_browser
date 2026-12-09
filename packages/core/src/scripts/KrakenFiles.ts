import type { Page, BrowserContext } from 'playwright'
import { getRandomNumber, secondToMillisecond } from '../utils/tools'
import type { Config, Logger } from '../types'
async function closeAdsIframe(page: Page) {
  await page.evaluate(() => {
    const iframe = document.querySelector('iframe')
    if (iframe) {
      iframe.remove()
    }
  })
}

async function main(context: BrowserContext, config: Config, logger: Logger) {
  const { browserId, videoUrl, pageLoading, minViewingDuration, maxViewingDuration } = config

  const page = await context.newPage()

  logger.debug(`${browserId} 正在访问视频 ${videoUrl}`)
  // 访问视频
  await page.goto(videoUrl, {
    timeout: secondToMillisecond(pageLoading),
    referer: config.refererUrl
  })

  // 随机等待5 - 10秒
  await page.waitForTimeout(secondToMillisecond(getRandomNumber(5, 10)))

  for (let i = 0; i < 20; i++) {
    logger.debug(`${browserId} 点击播放按钮`)

    try {
      const newPagePromise = page.waitForEvent('popup', {
        timeout: 5000
      })

      await closeAdsIframe(page)
      // 点击播放按钮
      await page.click(
        'body > div.nk-app-root > div > div.nk-content.nk-content-fluid > div > div > div > div.nk-block.invest-block > div > div.col-lg-8 > div.invest-field.form-group > div > div.file-details.col-md-12.col-xs-12 > div.play-vid-parent > div.plyr.plyr--full-ui.plyr--video.plyr--html5.plyr--fullscreen-enabled.plyr--paused.plyr--stopped.plyr--pip-supported.plyr__poster-enabled > button',
        {
          force: true
        }
      )

      const newPage = await newPagePromise
      await newPage.waitForLoadState('networkidle', {
        timeout: 5000
      })
    } catch (error: any) {
      if (error.message.includes('page.click')) {
        throw new Error(`${browserId} 未找到播放按钮`)
      }
    }

    // 关闭多余的页面
    logger.debug(`${browserId} 关闭多余的页面`)
    // 随机等待5 - 10秒
    await page.waitForTimeout(secondToMillisecond(getRandomNumber(2, 5)))
    const pages = context.pages()
    for (const page of pages) {
      if (page.url() !== videoUrl) {
        await page.close()
      }
    }

    await page.waitForTimeout(secondToMillisecond(getRandomNumber(1, 5)))

    // 存在播放视频按钮
    const visible = await page.locator('.plyr__poster-enabled > button[aria-label="Play"]').isVisible()

    if (!visible) {
      logger.debug(`${browserId} 播放视频`)
      // 随机等待
      await page.waitForTimeout(secondToMillisecond(getRandomNumber(2, 10)))

      // 鼠标滚轮
      await page.mouse.wheel(0, getRandomNumber(30, 100))

      // 观看视频
      await page.waitForTimeout(
        secondToMillisecond(getRandomNumber(minViewingDuration, maxViewingDuration))
      )
      logger.info(`${browserId} 观看视频完成`)
      break
    }

    logger.debug(`${browserId} 按钮存在，继续播放视频`)
  }
}

export default main

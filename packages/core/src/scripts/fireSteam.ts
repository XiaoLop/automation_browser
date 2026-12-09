import type { Browser, Page, BrowserContext } from 'playwright'
import { getRandomNumber, secondToMillisecond } from '../utils/tools'
import type { Config, Logger } from '../types'

const iframeSelector = `div.panel.download.video > div > div.download-top > iframe`
// 播放按钮
const playSelector = `#videojs > button.vjs-big-play-button`
// 是否播放  存在则表示视频已播放
const isPlaySelector =
  '#videojs > div.vjs-control-bar > button.vjs-play-control.vjs-control.vjs-button[title="Pause"]'

// vjs-play-control vjs-control vjs-button vjs-playing

async function main(context: BrowserContext, config: Config, logger: Logger) {
  const { browserId, videoUrl, pageLoading, minViewingDuration, maxViewingDuration } = config
  const maxCloseAds = getRandomNumber(20, 30)

  const page = await context.newPage()

  logger.debug(`${browserId} 正在访问视频 ${videoUrl}`)

  await page.goto(videoUrl, {
    timeout: secondToMillisecond(+pageLoading)
    // referer: config.refererUrl
  })

  await page.waitForTimeout(secondToMillisecond(getRandomNumber(5, 10)))
  logger.debug(`${browserId} 页面加载完成`)

  const videoSiteUrl = page.url()

  for (let i = 0; i < maxCloseAds; i++) {
    // 回到视频页面
    await page.bringToFront()

    await page.waitForSelector(iframeSelector, {
      state: 'visible'
    }) // 等待iframe加载完成
    const iframe = page.frameLocator(iframeSelector)

    // 等待 iframe 内部播放按钮出现
    await iframe
      .locator(playSelector)
      .waitFor({ state: 'visible', timeout: secondToMillisecond(+pageLoading) })
    // 点击播放按钮
    await iframe.locator(playSelector).click({ force: true })

    const rate = getRandomNumber(1, 100)

    if (rate <= 5) {
      // 等待页面加载完成
      await page.waitForLoadState('load', {
        timeout: secondToMillisecond(pageLoading)
      })
      await page.waitForTimeout(secondToMillisecond(getRandomNumber(50, 100)))
    }

    await page.waitForTimeout(secondToMillisecond(getRandomNumber(2, 5)))

    const pages = context.pages()
    for (const page of pages) {
      if (page.url() !== videoSiteUrl) {
        await page.close()
      }
    }

    await page.waitForTimeout(secondToMillisecond(getRandomNumber(3, 5)))

    // 回到视频页面
    await page.bringToFront()

    const isPlay = await iframe.locator(isPlaySelector).isVisible()
    logger.debug(`${browserId} 是否播放 ${isPlay}`)
    // 判断是否播放
    if (isPlay) {
      // 播放视频
      logger.debug(
        `${browserId} 开始观看视频, 观看时长 ${minViewingDuration} ~ ${maxViewingDuration} 秒`
      )
      await page.waitForTimeout(
        secondToMillisecond(getRandomNumber(+minViewingDuration, +maxViewingDuration))
      )

      logger.info(`${browserId} 观看完成`)

      return
    }
    logger.debug(`${browserId} 视频未播放`)
  }

  logger.error(`${browserId} 视频观看失败`)
}

export default main

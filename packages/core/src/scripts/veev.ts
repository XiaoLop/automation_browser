import type { BrowserContext } from 'playwright'
import { getRandomNumber, secondToMillisecond } from '../utils/tools'
import type { Config, Logger } from '../types'

const iframeSelector = `#veev_player > div > iframe`
// 播放按钮
const playSelector = `#wiwi-watch > div.wiwi-watch-container > div.wwc-play-button-wrapper > div.wwc-play-button > div > div > div`
// 是否播放
const isPlaySelector =
  '#wiwi-watch > div.wiwi-watch-container > div.wwc-play-button-wrapper > div.wwc-play-button > div > div > div'

async function main(context: BrowserContext, config: Config, logger: Logger) {
  const { browserId, videoUrl, pageLoading, minViewingDuration, maxViewingDuration } = config
  const maxCloseAds = getRandomNumber(5, 20)

  const page = await context.newPage()

  logger.debug(`${browserId} 正在访问视频 ${videoUrl}`)

  await page.goto(videoUrl, {
    timeout: secondToMillisecond(pageLoading),
    // referer: config.refererUrl
  })
  // // 关闭广告次数
  // let closeAdCount = 0
  // const playVideo = async () => {
  //   // 等待2-10秒
  //   await page.waitForTimeout(secondToMillisecond(getRandomNumber(2, 10)))

  //   if (closeAdCount > maxCloseAds) {
  //     logger.info(`${browserId} 关闭广告次数超过最大值 ${maxCloseAds} 次，停止播放视频`)
  //     return false
  //   }

  //   // 获取iframe
  //   await page.waitForSelector(iframeSelector)
  //   const iframe = page.frameLocator(iframeSelector)
  //   // 点击播放按钮
  //   logger.debug(`${browserId} 点击播放按钮`)
  //   await iframe.locator(playSelector).click({ force: true })
  //   // 等待1-3秒
  //   await page.waitForTimeout(secondToMillisecond(getRandomNumber(1, 3)))
  //   await iframe.locator(playSelector).click({ force: true })

  //   // 等待5-10秒
  //   await page.waitForTimeout(secondToMillisecond(getRandomNumber(5, 10)))

  //   const rate = getRandomNumber(1, 100)

  //   if (rate <= 5) {
  //     // 等待页面加载完成
  //     logger.debug(`${browserId} 等待广告加载完成`)
  //     await page.waitForLoadState('load', {
  //       timeout: secondToMillisecond(pageLoading)
  //     })
  //     await page.waitForTimeout(secondToMillisecond(getRandomNumber(5, 20)))
  //     logger.debug(`${browserId} 广告加载完成`)
  //   }


  //   await page.waitForTimeout(secondToMillisecond(getRandomNumber(2, 6)))


  //   logger.debug(`${browserId} 关闭广告`)
  //   const pages = context.pages()
  //   for (const page of pages) {
  //     if (page.url() !== videoUrl) {
  //       await page.close()
  //     }
  //   }

  //   // 回到视频页面
  //   // await page.bringToFront()
  //   console.log(pages.map(page => page.url()))

  //   console.log(page)

  //   await page.waitForTimeout(secondToMillisecond(getRandomNumber(1, 5)))
  //   if (!(await iframe.locator(isPlaySelector).isVisible())) {
  //     logger.debug(`${browserId} 视频未播放，尝试重新播放`)
  //     closeAdCount++
  //     return await playVideo()
  //   }

  //   logger.debug(`${browserId} 开始观看视频`)
  //   await page.waitForTimeout(
  //     secondToMillisecond(getRandomNumber(minViewingDuration, maxViewingDuration))
  //   )

  //   logger.info(`${browserId} 观看完成`)
  //   return true
  // }

  // await playVideo()
}

export default main

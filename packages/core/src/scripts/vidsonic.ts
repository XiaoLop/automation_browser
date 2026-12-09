import type { Page, BrowserContext } from 'playwright'
import { getRandomNumber, secondToMillisecond } from '../utils/tools'
import type { Config, Logger } from '../types'

// 播放按钮
const playSelector = `#player-container > div > button`
// 是否播放  存在则表示视频已播放
const isPlaySelector =
  '#player-container > div > button[data-plyr="play"]'

const playVideo = async (
  page: Page,
  context: BrowserContext,
  closeAdCount: number,
  maxCloseAds: number,
  logger: Logger,
  browserId: string,
  videoUrl: string,
  pageLoading: number,
  minViewingDuration: number,
  maxViewingDuration: number
) => {
  if (closeAdCount > maxCloseAds) {
    logger.error(`${browserId} 关闭广告次数超过最大值 ${maxCloseAds} 次，停止播放视频`)
    return false
  }

  // 回到视频页面
  await page.bringToFront()

  // 等待 iframe 内部播放按钮出现
  await page.locator(playSelector).waitFor({ state: 'visible', timeout:secondToMillisecond(+pageLoading) })
  // 点击播放按钮
  await page.locator(playSelector).click({ force: true })

  const rate = getRandomNumber(1, 100)

  if (rate <= 5) {
    // 等待页面加载完成
    await page.waitForLoadState('load', {
      timeout: secondToMillisecond(pageLoading)
    })
    await page.waitForTimeout(secondToMillisecond(getRandomNumber(5, 20)))
  }

  await page.waitForTimeout(secondToMillisecond(getRandomNumber(2, 5)))

  const pages = context.pages()
  for (const page of pages) {
    if (page.url() !== videoUrl) {
      await page.close()
    }
  }

  // 回到视频页面
  await page.bringToFront()

  await page.waitForTimeout(secondToMillisecond(getRandomNumber(3, 5)))

  const isPlay = await page.locator(isPlaySelector).isVisible()
  logger.debug(`${browserId} 是否播放 ${isPlay}`)
  // 判断是否播放, 存在播放按钮表示没有播放
  if (isPlay) {
    closeAdCount++
    return await playVideo(
      page,
      context,
      closeAdCount,
      maxCloseAds,
      logger,
      browserId,
      videoUrl,
      pageLoading,
      minViewingDuration,
      maxViewingDuration
    )
  }

  logger.debug(
    `${browserId} 开始观看视频, 观看时长 ${minViewingDuration} ~ ${maxViewingDuration} 秒`
  )
  await page.waitForTimeout(
    secondToMillisecond(getRandomNumber(+minViewingDuration, +maxViewingDuration))
  )

  logger.info(`${browserId} 观看完成`)
  return true
}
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

  // 关闭广告次数
  let closeAdCount = 0

  await playVideo(
    page,
    context,
    closeAdCount,
    maxCloseAds,
    logger,
    browserId,
    videoUrl,
    pageLoading,
    minViewingDuration,
    maxViewingDuration
  )
}

export default main

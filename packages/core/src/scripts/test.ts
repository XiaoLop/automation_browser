import type { BrowserContext } from 'playwright'
import { getRandomNumber, secondToMillisecond } from '../utils/tools'
import type { Config, Logger } from '../types'

const iframeSelector = `body > div.container > div.panel.download.video > div > div.download-top > iframe`
// 播放按钮
const playSelector = `#videojs > button.vjs-big-play-button`
// 是否播放  存在则表示视频已播放
const isPlaySelector =
  '#videojs > div.vjs-control-bar > button.vjs-play-control.vjs-control.vjs-button.vjs-playing'

async function main(context: BrowserContext, config: Config, logger: Logger) {
  const { browserId, videoUrl, pageLoading, minViewingDuration, maxViewingDuration } = config
  const maxCloseAds = getRandomNumber(5, 20)

  const page = await context.newPage()


  await page.goto('https://www.browserscan.net/zh', {
    timeout: secondToMillisecond(pageLoading)
  })
}

export default main

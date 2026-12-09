import type { Browser, Page, BrowserContext } from 'playwright'
import CryptoJS from 'crypto-js'
import { getRandomNumber, secondToMillisecond } from '../utils/tools'
import type { Config, Logger } from '../types'
import crypto from 'crypto'

type AdReportData = {
  pointId: 'advertise_request' | 'advertise_request',
  type: 1,
  video: string,
  adId: number,
  templateId: 74,
  userStr: string
}

type ReportData = {
  pointId:
   | 'share_loaded_page'
   | 'share_push_close'
   | 'share_center_play_button'
   | 'share_banner_close'
   | 'share_progress',
  type: 1,
  video: string,
  userStr: string
}

// AES加密配置
const AES_KEY = CryptoJS.enc.Utf8.parse('kP9rT2vN8mJ1bZ6c')
const AES_IV = CryptoJS.enc.Utf8.parse('d7e8f9a0b1c2d3e4')
// 引入 MD5 函数
const md5 = CryptoJS.MD5

const generateSignature = (contents: string, reqId: string) => {
  const rawData = `t:WF;kZKMcXwKqE${reqId}${contents}`
  return CryptoJS.AES.encrypt(rawData, AES_KEY, {
    iv: AES_IV,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7
  }).toString()
}

async function adReport(page: Page, data: AdReportData, userClient: string) {

  const uuid = crypto.randomUUID()
  const reportContents = md5(JSON.stringify(data)).toString()

  await page.evaluate(([userClient, uuid, signature, data]) => {
    try {
      const timestamp = Date.now()

      const headers = new Headers()
      headers.append('Content-Type', 'application/json')
      headers.append('a-time', timestamp.toString())
      headers.append('a-req-id', uuid as string)
      headers.append('user-client', userClient as string)
      headers.append('country-no', navigator.language || 'en_US')
      headers.append('a-sign', signature as string)

      fetch(`https://apbood.boodstream.com/v1/point/adReport`, {
        method: 'POST',
        headers,
        body: JSON.stringify(data)
      }).then(response => {
        console.log('Report sent successfully')
      }).catch(error => {
        console.error('Error sending report:', error)
      })
    } catch (e: any) {
      return e.message
    }

  }, [userClient, uuid, generateSignature(reportContents, uuid), data])
}

async function report(page: Page, data: ReportData, userClient: string) {

  const uuid = crypto.randomUUID()
  const reportContents = md5(JSON.stringify(data)).toString()

  await page.evaluate(([userClient, uuid, signature, data]) => {
    try {
      const timestamp = Date.now()

      const headers = new Headers()
      headers.append('Content-Type', 'application/json')
      headers.append('a-time', timestamp.toString())
      headers.append('a-req-id', uuid as string)
      headers.append('user-client', userClient as string)
      headers.append('country-no', navigator.language || 'en_US')
      headers.append('a-sign', signature as string)

      fetch(`https://apbood.boodstream.com/v1/point/report`, {
        method: 'POST',
        headers,
        body: JSON.stringify(data)
      }).then(response => {
        console.log('Report sent successfully')
      }).catch(error => {
        console.error('Error sending report:', error)
      })
    } catch (e: any) {
      return e.message
    }

  }, [userClient, uuid, generateSignature(reportContents, uuid), data])
}


const tasks = [
  async (page: Page, userClient: string, videoId: string, userStr: string) => {
    const adReportData: AdReportData = {
      pointId: 'advertise_request',
      type: 1,
      adId: 1303,
      video: videoId,
      templateId: 74,
      userStr: userStr
    }

    const reportData: ReportData = {
      pointId: 'share_push_close',
      type: 1,
      video: videoId,
      userStr: userStr
    }

    await adReport(page, adReportData, userClient)
    await report(page, reportData, userClient)

  },
  async (page: Page, userClient: string, videoId: string, userStr: string) => {
    const adReportData: AdReportData = {
      pointId: 'advertise_request',
      type: 1,
      video: videoId,
      adId: 1303,
      templateId: 74,
      userStr: userStr
    }
    await adReport(page, adReportData, userClient)
  },
  async (page: Page, userClient: string, videoId: string, userStr: string) => {
    const adReportData: AdReportData = {
      pointId: 'advertise_request',
      type: 1,
      video: videoId,
      adId: 1293,
      templateId: 74,
      userStr: userStr
    }
    await adReport(page, adReportData, userClient)
  },
  async (page: Page, userClient: string, videoId: string, userStr: string) => {
    const adReportData: AdReportData = {
      pointId: 'advertise_request',
      type: 1,
      video: videoId,
      adId: 1339,
      templateId: 74,
      userStr: userStr
    }
    await adReport(page, adReportData, userClient)
  },
  async (page: Page, userClient: string, videoId: string, userStr: string) => {
    const reportData: ReportData = {
      pointId: 'share_center_play_button',
      type: 1,
      video: videoId,
      userStr: userStr
    }
    await report(page, reportData, userClient)
  }
]

const adtasks = [
  // 点击页面上的banner广告
  async (page: Page, userClient: string, videoId: string, userStr: string) => {
    const adReportData: AdReportData = {
      pointId: 'advertise_request',
      type: 1,
      adId: 1296,
      video: videoId,
      templateId: 74,
      userStr: userStr
    }

    const reportData: ReportData = {
      pointId: 'share_banner_close',
      type: 1,
      video: videoId,
      userStr: userStr
    }

    await adReport(page, adReportData, userClient)
    await report(page, reportData, userClient)

  },
  // 点击页面上的push广告
  async (page: Page, userClient: string, videoId: string, userStr: string) => {
    const adReportData: AdReportData = {
      pointId: 'advertise_request',
      type: 1,
      adId: 1339,
      video: videoId,
      templateId: 74,
      userStr: userStr
    }

    const reportData: ReportData = {
      pointId: 'share_push_close',
      type: 1,
      video: videoId,
      userStr: userStr
    }

    await adReport(page, adReportData, userClient)
    await report(page, reportData, userClient)

  },
  // 拉动视频进度条
  async (page: Page, userClient: string, videoId: string, userStr: string) => {
    const adReportData: AdReportData = {
      pointId: 'advertise_request',
      type: 1,
      adId: 1295,
      video: videoId,
      templateId: 74,
      userStr: userStr
    }

    const reportData: ReportData = {
      pointId: 'share_progress',
      type: 1,
      video: videoId,
      userStr: userStr
    }

    await adReport(page, adReportData, userClient)
    await report(page, reportData, userClient)

  }
]

async function main(context: BrowserContext, config: Config, logger: Logger) {
  const { browserId, videoUrl, pageLoading, minViewingDuration, maxViewingDuration } = config

  const page = await context.newPage()

  logger.debug(`${browserId} 正在访问视频 ${videoUrl}`)

  let userClient: string | undefined = undefined
  let userStr: string | undefined = undefined
  let videoId: string | undefined = undefined

  // 监听请求
  page.on('request', async (request) => {
    // 监听 /heartPoint
    if (request.url().includes('/heartPoint')) {
      const headers = request.headers()
      if (userClient === undefined && headers['user-client']) {
        userClient = headers['user-client']
      }

      const requestBody = request.postData()
      if (requestBody) {
        const parsedBody = JSON.parse(requestBody)
        if (userStr === undefined && parsedBody.userStr) {
          userStr = parsedBody.userStr
        }
        if (videoId === undefined && parsedBody.video) {
          videoId = parsedBody.video
        }
      }
    }
  })

  await page.goto(videoUrl, {
    timeout: secondToMillisecond(+pageLoading),
    referer: config.refererUrl
  })

  // 在页面中等待 60 - 120秒
  await page.waitForTimeout(Math.floor(Math.random() * 60 + 60) * 1000)

  // 获取视频链接与当前的页面URL进行对比，如果不一致则说明页面重定向了，可能是因为视频链接过期了，这时候直接结束任务
  const currentUrl = page.url()
  if (currentUrl !== videoUrl) {
    logger.error(`${browserId} 视频重定向`)
    return;
  }


  logger.debug(`${browserId} 获取用户信息:`)
  if (userClient === undefined || userStr === undefined || videoId === undefined) {
    logger.error(`${browserId} 获取用户信息失败`, { userClient, userStr, videoId })
    return;
  }

  logger.debug(`${browserId} 开始执行任务:`)
  for (const task of tasks) {
    // 等待3-5秒
    await page.waitForTimeout(Math.floor(Math.random() * 3 + 3) * 1000)
    await task(page, userClient, videoId, userStr)
  }

  // 等待60-120秒
  await page.waitForTimeout(Math.floor(Math.random() * 60 + 60) * 1000)

  logger.debug(`${browserId} 开始执行广告相关任务:`)
  for (const adtask of adtasks) {
    // 等待3-5秒
    await page.waitForTimeout(Math.floor(Math.random() * 3 + 3) * 1000)
    await adtask(page, userClient, videoId, userStr)
  }

  // 等待30-60秒
  await page.waitForTimeout(Math.floor(Math.random() * 30 + 30) * 1000)

  logger.info(`${browserId} 任务执行完成`)
}

export default main

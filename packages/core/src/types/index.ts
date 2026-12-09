export type LoggerInfo = {
  level: 'info' | 'error' | 'warn' | 'debug'
  message: string
  meta?: Object
  stats: {
    error: number
    warn: number
    debug: number
    info: number
  }
}

export type WorkerLoggerInfo = {
  level: 'info' | 'error' | 'warn' | 'debug',
  message: string,
  meta?: Object,
}


export interface Logger {
  debug(message: string, meta?: Object): void
  error(message: string, meta?: Object): void
  info(message: string, meta?: Object): void
  warn(message: string, meta?: Object): void
}

export type BrowserManagerOptions = {
  platform: string // 平台
  chromiumPath: string // 浏览器启动路径
  headless: boolean // 是否无头模式
  threadCount: number // 线程数
  pageLoading: number // 页面加载时间
  minViewingDuration: number // 最小浏览时长 秒
  maxViewingDuration: number // 最大浏览时长 秒
  adsSuccessRate: number // 广告成功率 0-100
}

export type BrowserData = {
  videoList: string[]
  proxyList: string[]
  refererList: string[]
  callbackLogger: (info: LoggerInfo) => void // 日志回调
}

export type ScriptConfig = {
  platform: string
  headless: boolean // 是否无头模式
  threadCount: number // 线程数
  pageLoading: number // 页面加载时间
  proxyPath: string // 代理路径
  videoPath: string // 视频路径
  refererPath: string; // referer路径
  minViewingDuration: number // 最小浏览时长 毫秒
  maxViewingDuration: number // 最大浏览时长 毫秒
  adsSuccessRate: number // 广告成功率 0-100
}


export type Config = {
  browserId: string
  videoUrl: string
  refererUrl: string
  pageLoading: number
  minViewingDuration: number // 最小浏览时长 秒
  maxViewingDuration: number // 最大浏览时长 秒
  adsSuccessRate: number // 广告成功率 0-100
}


export type BrowserOptions = {
  videoUrl: string,
  refererUrl: string,
  proxyUrl: string,
  minViewingDuration: number,
  maxViewingDuration: number,
  adsSuccessRate: number,
  browserId: string,
  platform: string,
  chromiumPath: string,
  headless: boolean,
  pageLoading: number
}

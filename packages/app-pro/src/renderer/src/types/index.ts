export type ScriptConfig = {
  platform?: string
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

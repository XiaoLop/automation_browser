import { getConfig, getCacheDir } from '@/utils/tools'
import path from 'path'
import { ScriptConfigBas } from '@/scheduledTask/schema/ScriptConfig'
import logger from '@/utils/logger'
import { ScriptConfigBasType } from '@/types/browserManager'

export type BasConfigObject = {
  [K in
    | 'disguise'
    | 'User-Agent'
    | 'is_use_fingerprint_text'
    | 'Fingerprint'
    | 'Fingerprint_text'
    | 'Fingerprint_tags'
    | 'Platform'
    | 'window_number'
    | 'video_url'
    | 'source_url'
    | 'proxy_text'
    | 'min_duration'
    | 'max_duration'
    | 'ads_success_loading_rate']: string | undefined | number
}


export const Platforms:string[] = [
  'vidNest',
  'KrakenFiles',
  'boodStream',
  'streamTape',
  'vidara',
  'mixdrop',
  'imgpv',
  'bigshare',
  'doodstream'
]

export default class BasConfig {
  private basConfig: BasConfigObject | null = null
  private basTitle: string | null = null

  async updateBasConfig() {
    try {
      const config = await getConfig() as ScriptConfigBasType
      const versionResult = ScriptConfigBas.safeParse(config)
      if (!versionResult.success) {
        logger.error('脚本配置数据缺失')
        this.basConfig = null
        this.basTitle = null
        return false
      }

      const configData = versionResult.data

      const Platform = Platforms.indexOf(configData.platform)

      if(Platform === -1){
        logger.error('平台不存在')
        this.basConfig = null
        return false
      }

      this.basTitle = configData.meta.basTitle
      this.basConfig = {
        Platform: Platform,
        window_number: configData.meta.windowCount,
        video_url: path.resolve(getCacheDir(), 'videoList.txt'),
        source_url: path.resolve(getCacheDir(), 'websiteSource.txt'),
        proxy_text: path.resolve(getCacheDir(), 'proxyList.txt'),
        min_duration: configData.meta.minDuration,
        max_duration: configData.meta.maxDuration,
        ads_success_loading_rate: configData.meta.adsSuccessLoadingRate,
        disguise: 1,
        'User-Agent': '',
        is_use_fingerprint_text: 0,
        Fingerprint: configData.fingerprint.fingerprintKey,
        Fingerprint_text: path.resolve(getCacheDir(), 'fingerprint.txt'),
        Fingerprint_tags: ''
      }
      return true
    } catch (error) {
      return false
    }
  }

  // 获取配置
  getBasConfig() {
    return {
      basConfig: this.basConfig,
      basTitle: this.basTitle
    }
  }
}

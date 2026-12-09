import mqtt, { IClientOptions} from 'mqtt'
import { getMacAddress } from '@/utils/tools'
import logger from '../utils/logger'
import type { MqttOptions, WatchStatusCallback } from '@/types/mqtt'

class MqttService {
  options:MqttOptions
  client:mqtt.MqttClient | null
  _status:number
  _watchStatusCallback:WatchStatusCallback | null
  _willOptions: IClientOptions['will']
  constructor(options:MqttOptions) {
    this.options = options
    this.client = null
    this._status = 0 // 设备状态 0: 离线 1: 在线
    this._watchStatusCallback = null

    this._willOptions = {
      topic: `device/will/${this.options.clientId}`,
      payload: JSON.stringify({
        macAddress: this.options.clientId,
      })
    }
  }

  get status() {
    return this._status
  }

  set status(value) {
    if (value === this._status) return
    this._status = value
    this._watchStatusCallback && this._watchStatusCallback(this.status)
  }

  connect() {
    const { host, ...config } = this.options
    this.client = mqtt.connect(host, {
      ...config,
      clientId: import.meta.env.VITE_MQTT_PREFIX + this.options.clientId,
      will: this._willOptions
    })

    this.client.on('connect', () => {

      // 初始化订阅
      this.subscribeInit()

      this.status = 1
    })

    this.client.on('error', (err) => {
      logger.error('MQTT 连接失败', err)
    })

    this.client.on('message', async (topic:any, message: any) => {
      const data= JSON.parse(message.toString())
      logger.debug('MQTT 收到消息', {
        topic,
        data
      })
    })

    this.client.on('close', () => {
      logger.info('MQTT 连接已关闭')
      this.status = 0
    })
  }

  /**
   * 初始化订阅
   */
  subscribeInit() {
    // 订阅设备命令
    this.client!.subscribe(`device/command/${this.options.clientId}`, (err) => {
      if (err) {
        logger.error('MQTT 订阅失败', {
          message: err.message
        })
        return
      }
    })
  }

  /**
   * 发送消息
   */
  async publish<T>(topic: string, data?: T) {
    logger.debug('MQTT 发送消息', {
      topic: topic + `/${this.options.clientId}`,
      data
    })
    try {
      await this.client!.publishAsync(topic + `/${this.options.clientId}`, JSON.stringify({
        macAddress: this.options.clientId,
        timestamp: Date.now(),
        ...data
      }))
    } catch (error: any) {
      logger.error('MQTT 发送消息失败', {
        message: error.message
      })
      throw error
    }
  }

  /**
   * 监听 MQTT状态
   */
  onStatus(callback: WatchStatusCallback) {
    this._watchStatusCallback = callback
  }

}

export default new MqttService({
  host: import.meta.env.VITE_MQTT_HOST,
  clientId: getMacAddress(),
  username: import.meta.env.VITE_MQTT_USERNAME,
  password: import.meta.env.VITE_MQTT_PASSWORD,
  reconnectPeriod: 30000, // 30秒重连一次
  clean: true
})

import mqttService from './index'
import { getMacAddress } from '@/utils/tools'
import type { MqttStatus } from '@/types/mqtt'

// 发送配置是否成功的消息
export async function responsePublish(status: MqttStatus, message: string, data: any) {
  const response = {
    macAddress: getMacAddress(),
    status,
    message,
    data,
    timestamp: Date.now(),
  }

  return await mqttService.publish(`device/updateScriptsConfigResponse/${getMacAddress()}`, response)
}

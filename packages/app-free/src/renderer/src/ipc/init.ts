import { createIpcMainListener } from '@/utils/IpcRenter'
import { updateLogger } from '@/hooks/loggerManganer'
import { updateStatus } from '@/hooks/deviceInfo'
import { updateScriptStatus } from '@/hooks/scriptStatus'

export default function initMainIpc() {
  // 监听脚本日志
  createIpcMainListener('script:logger', (_, data) => updateLogger(JSON.parse(data)))
  // 监听脚本状态
  createIpcMainListener('script:status', (_, data) => updateScriptStatus(JSON.parse(data)))

  // 监听设备状态
  createIpcMainListener('device:status', (_, data) => updateStatus(JSON.parse(data)))
}

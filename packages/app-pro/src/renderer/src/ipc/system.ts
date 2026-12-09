import IpcRenderer from '@/utils/IpcRenter'
import { ScriptConfig } from '@/types'

export const systemIpc = new IpcRenderer('system')


type SystemResponse<T> = {
  code: number
  message: string
  data: T
}

// 启动脚本
export function startScript(config: ScriptConfig) {
  return systemIpc.invoke('startScript', config)
}


// 打开系统文件夹
export function openSystemFile() {
  return systemIpc.invoke('openSystemFile')
}


// 获取配置
export function getConfig() {
  return systemIpc.invoke('getConfig')
}

// 获取脚本列表
export function getScripts<T>(): Promise<SystemResponse<T>> {
  return systemIpc.invoke('getScripts')
}

// 停止脚本
export function stopScript() {
  return systemIpc.invoke('stopScript')
}


import IpcRenderer from '@/utils/IpcRenter'

export const systemIpc = new IpcRenderer('system')

// 设备初始化
export function initDevice() {
  return systemIpc.invoke('initDevice')
}


// 获取app版本
export function getVersion() {
  return systemIpc.invoke('getVersion')
}

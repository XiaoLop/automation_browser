import { ref } from 'vue'



type DeviceInfo = {
  mac: string
  status: number // 0: 离线 1: 在线
  hostName: string
}


export const deviceInfo = ref<DeviceInfo>({
  mac: '', // mac地址
  status: 0, // 设备状态
  hostName: ''
})


// 更新设备状态
export function updateStatus({status}: {status: number}) {
  deviceInfo.value.status = status
}


// 更新设备信息
export function updateDeviceInfo(info: DeviceInfo) {
  deviceInfo.value = info
}

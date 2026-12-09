import { ipcMain, IpcMainInvokeEvent } from 'electron'

class IpcMainBaseController {
  prefix: string
  constructor(prefix: string) {
    this.prefix = prefix
  }
  getChannleName(eventName: string) {
    return `${this.prefix}:${eventName}`
  }
}

type ServiceFunction = (...args: any[]) => Promise<any>

/**
 * 拦截通信
 */
function interceptIpcMainEvent(_channel: string, serviceFunction: ServiceFunction) {
  return async (_event: IpcMainInvokeEvent, ...args: any[]) => {
    try {
      const result = await serviceFunction(_event,...args)

      // 确保返回值是可序列化的
      try {
        JSON.stringify(result)
        return result
      } catch (serializationError) {
        return {
          code: 500,
          message: '返回数据包含不可序列化的对象',
          data: null
        }
      }
    } catch (error: any) {

      // 确保错误响应是可序列化的
      return {
        code: 500,
        message: error.message || '未知错误',
        data: null
      }
    }
  }
}

/**
 * 枚举类的方法，将类的方法绑定到ipcMain上
 * @param clsInstances 类的实例数组
 */
export const enumControllerMethods = (clsInstances: IpcMainBaseController[]): void => {
  const filterKeys = ['constructor']

  clsInstances.forEach((clsInstance) => {
    const keys = Object.getOwnPropertyNames(clsInstance.constructor.prototype)

    keys.forEach((key) => {
      if (filterKeys.includes(key)) {
        return
      }
      const serviceFunction = (clsInstance as any)[key].bind(clsInstance)

      if (typeof serviceFunction === 'function') {
        const channel = clsInstance.getChannleName(key)
        // 通过getChannelName拿到需要监听的channel，进行事件绑定
        ipcMain.handle(channel, interceptIpcMainEvent(channel, serviceFunction))
      }
    })
  })
}

export default IpcMainBaseController

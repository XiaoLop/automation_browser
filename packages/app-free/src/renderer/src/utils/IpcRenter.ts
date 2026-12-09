import { toRaw } from 'vue'
import type { IpcRenderer as ElectronIpcRenderer } from '@electron-toolkit/preload'


/**
 * 封装 electron ipcRenderer，提供 invoke 方法
 */
export default class IpcRenderer {
  prefix:string
  ipcRenderer: ElectronIpcRenderer
  constructor(prefix: string) {
    this.prefix = prefix
    this.ipcRenderer = window.electron.ipcRenderer
  }

  // 深度去除 Vue 响应式代理，确保传入 IPC 的参数可被结构化克隆
  _sanitizeForIPC(value:any) {
    const raw = toRaw(value)
    if (raw === null || raw === undefined) return raw

    const type = typeof raw
    if (type !== 'object') return raw

    if (Array.isArray(raw)) {
      return raw.map((item) => this._sanitizeForIPC(item))
    }

    // 仅处理纯对象，保留原型为 Object 的数据结构
    const plain = Object.create(null)
    for (const key of Object.keys(raw)) {
      plain[key] = this._sanitizeForIPC(raw[key])
    }
    return plain
  }

  // 发送 IPC 请求给主进程
  async invoke(channel: string, ...args: any[]) {
    try {
      const fullChannel = `${this.prefix}:${channel}`
      const result = await this.ipcRenderer.invoke(
        fullChannel,
        ...args.map((arg) => this._sanitizeForIPC(arg))
      )

      if (result.code !== 200) {
        throw new Error(result.message || 'IPC 调用失败')
      }

      return result as {
        code: number,
        message: string | null,
        data: any
      }
    } catch (error) {
      console.error('[invoke error]: ', error)
      throw error
    }
  }
}

// 创建 IPC 监听
export const createIpcMainListener = (prefix: string, callback: (event: any, ...args: any[]) => void) => {
  window.electron.ipcRenderer.on(prefix, callback)
}

import fs from 'fs'
import path from 'path'
import os from 'os'
import { getResourcesDir, getConfig } from '@/utils/tools'
import { ChildProcessWithoutNullStreams, spawn } from 'child_process'
import logger from '@/utils/logger'
import { linksToTemplate } from './utils/template'
import iconv from 'iconv-lite'

const mihomoConfig = {
  path: getResourcesDir('mihomo-windows'),
  name: 'mihomo-windows-amd64.exe'
}

enum ServiceState {
  Stopped = 'stopped', // 停止
  Starting = 'starting', // 启动中
  Running = 'running', // 运行中
  Stopping = 'stopping' // 停止中
}

class MihomoService {
  config = mihomoConfig
  service: ChildProcessWithoutNullStreams | null = null
  state: ServiceState = ServiceState.Stopped

  // 检查配置 true:配置存在 false:配置不存在
  async checkConfig() {
    const config = await getConfig()
    if (config?.vpn?.vpnLink) {
      return true
    } else {
      return false
    }
  }

  /* ================== 配置更新 ================== */

  async updateNode(links: string[], domainWhitelist: string[] = []) {
    if (!links || links.length === 0) return
    const configPath = path.join(this.config.path, 'config.yaml')
    const template = linksToTemplate(links, domainWhitelist)
    logger.debug('更新 Mihomo 配置文件')
    fs.writeFileSync(configPath, template)
  }

  /* ================== 启动服务 ================== */

  start(): Promise<void> {
    if (this.state === ServiceState.Running) {
      logger.error('Mihomo 已在运行中')
      return Promise.resolve()
    }

    if (this.state !== ServiceState.Stopped) {
      return Promise.reject(new Error(`当前状态 ${this.state}，无法启动服务`))
    }

    return new Promise(async (resolve, reject) => {
      if (!(await this.checkConfig())) {
        return reject(new Error('Mihomo 配置不存在'))
      }

      const mihomoExePath = path.resolve(this.config.path, this.config.name)

      if (!fs.existsSync(mihomoExePath)) {
        this.state = ServiceState.Stopped
        return reject(new Error('Mihomo 可执行文件不存在'))
      }

      this.state = ServiceState.Starting
      const proc = spawn(mihomoExePath, ['-d', this.config.path])
      this.service = proc

      let settled = false
      const safeResolve = async () => {
        if (!settled) {
          settled = true
          this.state = ServiceState.Running
          // 等待10秒
          await new Promise((resolve) => setTimeout(resolve, 10000))
          logger.info('Mihomo 服务进入 Running 状态')
          resolve()
        }
      }

      const safeReject = (err: Error) => {
        if (!settled) {
          settled = true
          this.state = ServiceState.Stopped
          this.service = null
          reject(err)
        }
      }

      /* ---------- stdout / stderr ---------- */

      // const stdoutDecoder = iconv.getDecoder('gbk')
      const stderrDecoder = iconv.getDecoder('gbk')

      proc.stdout.on('data', (data) => {
        // const text = stdoutDecoder.write(data)
        // logger.debug(text)

        // 通过网络检测服务是否已启动
        if (os.networkInterfaces()['mihomo']) {
          safeResolve()
        }
      })

      proc.stderr.on('data', (data) => {
        const text = stderrDecoder.write(data)
        logger.error(text)
      })

      /* ---------- 进程事件 ---------- */

      proc.once('error', (err) => {
        logger.error('Mihomo 启动失败', err)
        safeReject(err)
      })

      proc.once('exit', (code) => {
        logger.warn(`Mihomo 进程退出，code=${code}`)

        this.service = null
        this.state = ServiceState.Stopped
      })

      // ⏱ 兜底：超时仍未进入 Running
      setTimeout(() => {
        if (!settled) {
          safeReject(new Error('Mihomo 启动超时'))
          proc.kill()
        }
      }, 10000)
    })
  }

  /* ================== 停止服务 ================== */

  stop(): Promise<void> {
    if (this.state === ServiceState.Stopped) {
      return Promise.resolve()
    }

    if (this.state !== ServiceState.Running) {
      return Promise.reject(new Error(`当前状态 ${this.state}，无法停止服务`))
    }

    this.state = ServiceState.Stopping

    return new Promise((resolve) => {
      if (!this.service) {
        this.state = ServiceState.Stopped
        return resolve()
      }

      const proc = this.service

      proc.once('exit', () => {
        this.service = null
        this.state = ServiceState.Stopped
        logger.warn('Mihomo 服务已停止')
        resolve()
      })

      proc.kill()
    })
  }

  /* ================== 重启（状态机的甜点） ================== */

  async restart() {
    logger.warn('重启 Mihomo 服务')
    await this.stop()
    await this.start()
  }

  /* ================== 状态查询 ================== */

  getState() {
    return this.state
  }
}

export default new MihomoService()

import { Server } from 'proxy-chain'
import { EventEmitter } from 'events'
import logger from './logger.js'

/* -------------------- types -------------------- */

export type ProxyState =
  | 'idle'
  | 'starting'
  | 'running'
  | 'stopping'
  | 'error'

export interface ProxyInfo {
  url: string
  port: number
  connections: number
  state: ProxyState
  uptime: number
}

export interface ProxyStatus {
  state: ProxyState
  connections: number
  retries: number
}

export interface ProxyServiceOptions {
  port?: number // 端口
  verbose?: boolean // 是否打印日志
  prepareRequestFunction?: any // 拦截请求
  maxRetries?: number // 重试次数
  healthCheckInterval?: number // 健康检查间隔
}

/* -------------------- constants -------------------- */

const STATES = {
  IDLE: 'idle',
  STARTING: 'starting',
  RUNNING: 'running',
  STOPPING: 'stopping',
  ERROR: 'error'
} as const

/* -------------------- ProxyService -------------------- */

export default class ProxyService extends EventEmitter {
  private options: Required<ProxyServiceOptions>
  private server: Server | null = null
  private state: ProxyState = STATES.IDLE
  private activeConnections = new Set<number>()
  private retryAttempts = 0
  private healthTimer: NodeJS.Timeout | null = null

  constructor(options: ProxyServiceOptions = {}) {
    super()

    this.options = {
      port: options.port ?? 0,
      verbose: options.verbose ?? false,
      prepareRequestFunction: options.prepareRequestFunction ?? null,
      maxRetries: options.maxRetries ?? 3,
      healthCheckInterval: options.healthCheckInterval ?? 30_000
    }

    this.bindProcessEvents()
  }

  /* -------------------- lifecycle -------------------- */

  async start(): Promise<ProxyInfo> {
    if (this.state !== STATES.IDLE) {
      throw new Error(`Cannot start proxy in state: ${this.state}`)
    }

    this.state = STATES.STARTING

    try {
      this.server = new Server({
        port: this.options.port,
        verbose: this.options.verbose,
        prepareRequestFunction: this.options.prepareRequestFunction
      })

      this.bindServerEvents(this.server)

      await this.server.listen()

      this.state = STATES.RUNNING
      this.retryAttempts = 0

      const info = this.getProxyInfo()
      this.startHealthCheck()

      this.emit('started', info)

      return info
    } catch (err: any) {
      this.state = STATES.ERROR
      return this.retryOrThrow(err)
    }
  }

  async stop(): Promise<void> {
    if (this.state !== STATES.RUNNING || !this.server) return

    this.state = STATES.STOPPING
    this.stopHealthCheck()

    try {
      for (const id of this.activeConnections) {
        this.server.closeConnection(id)
      }

      await this.server.close(true)
    } finally {
      this.activeConnections.clear()
      this.server = null
      this.state = STATES.IDLE

      this.emit('stopped')
    }
  }

  async restart(): Promise<ProxyInfo> {
    await this.stop()
    return this.start()
  }

  /* -------------------- status -------------------- */

  getProxyInfo(): ProxyInfo {
    if (this.state !== STATES.RUNNING || !this.server) {
      throw new Error('Proxy is not running')
    }

    return {
      url: `http://127.0.0.1:${this.server.port}`,
      port: this.server.port,
      connections: this.activeConnections.size,
      state: this.state,
      uptime: process.uptime()
    }
  }

  getStatus(): ProxyStatus {
    return {
      state: this.state,
      connections: this.activeConnections.size,
      retries: this.retryAttempts
    }
  }

  /* -------------------- internals -------------------- */

  private bindServerEvents(server: Server): void {
    server.on('connectionOpened', ({ connectionId }: any) => {
      this.activeConnections.add(connectionId)
      this.emit('connectionOpened', connectionId)
    })

    server.on('connectionClosed', ({ connectionId, stats }: any) => {
      this.activeConnections.delete(connectionId)
      this.emit('connectionClosed', { connectionId, stats })
    })

    server.on('connectionFailed', ({ connectionId, error }: any) => {
      this.emit('connectionFailed', { connectionId, error })
      logger.warn(`Connection ${connectionId} failed`, error)
    })

    server.on('requestFailed', ({ request, error }: any) => {
      this.emit('requestFailed', {
        url: request?.url,
        error
      })
    })
  }

  private bindProcessEvents(): void {
    process.on('SIGINT', () => this.gracefulExit())
    process.on('SIGTERM', () => this.gracefulExit())

    process.on('uncaughtException', (err) => {
      logger.error('Uncaught Exception', err)
      this.emit('fatal', err)
      setTimeout(() => process.exit(1), 1000)
    })

    process.on('unhandledRejection', (err) => {
      logger.error('Unhandled Rejection', err)
    })
  }

  private async gracefulExit(): Promise<void> {
    await this.stop()
    process.exit(0)
  }

  private async retryOrThrow(err: any): Promise<ProxyInfo> {
    if (
      this.retryAttempts < this.options.maxRetries &&
      ['EADDRINUSE', 'EACCES'].includes(err?.code)
    ) {
      this.retryAttempts++
      const delay = 2 ** this.retryAttempts * 1000
      logger.warn(`Retrying proxy start in ${delay}ms...`)
      await new Promise(resolve => setTimeout(resolve, delay))
      return this.start()
    }

    throw err
  }

  private startHealthCheck(): void {
    if (!this.options.healthCheckInterval) return

    this.healthTimer = setInterval(() => {
      if (this.state !== STATES.RUNNING || !this.server) {
        this.emit('unhealthy')
      }
    }, this.options.healthCheckInterval)
  }

  private stopHealthCheck(): void {
    if (this.healthTimer) {
      clearInterval(this.healthTimer)
      this.healthTimer = null
    }
  }
}

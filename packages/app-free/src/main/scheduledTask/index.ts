import logger from '@/utils/logger'
import syncScriptConfig from './tasks/syncScriptConfig'

class ScheduledTask {
  scheduledTasks: Map<string, any>
  constructor() {
    this.scheduledTasks = new Map()
  }

  /**
   * 添加定时任务
   * @param name 任务名称
   * @param interval 时间间隔（分钟）
   * @param taskFunction 任务函数
   * @returns
   */
  addScheduledTask(
    name: string,
    interval: number,
    taskFunction: (...args: any[]) => void,
    ...args: any[]
  ) {
    if (this.scheduledTasks.has(name)) {
      logger.warn(`任务 ${name} 已存在，无法重复添加。`)
      return
    }

    logger.debug(`计划任务 ${name} 已添加, 间隔${interval} 分钟`)
    const task = setInterval(() => {
      taskFunction(...args)
    }, interval * 60 * 1000)
    this.scheduledTasks.set(name, task)
  }

  /**
   * 删除计划任务
   * @param name 任务名称
   */
  removeScheduledTask(name: string) {
    const task = this.scheduledTasks.get(name)
    if (task) {
      task && clearInterval(task)
      this.scheduledTasks.delete(name)
      logger.info(`任务 ${name} 已删除。`)
    } else {
      logger.warn(`任务 ${name} 不存在，无法删除。`)
    }
  }

  /**
   * 初始化计划任务
   */
  init() {
    // 同步脚本配置
    this.addScheduledTask('syncScriptConfig', Number(import.meta.env.VITE_SYNC_SCRIPT_CONFIG_TIMING), syncScriptConfig)
  }
}

const scheduledTask = new ScheduledTask()

export default scheduledTask

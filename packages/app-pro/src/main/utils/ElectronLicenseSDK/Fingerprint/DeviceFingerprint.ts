import { machineId } from 'node-machine-id'
import { graphics, mem, cpu, osInfo, system, diskLayout } from 'systeminformation'
import type { Systeminformation } from 'systeminformation'
import { screen } from 'electron'
import logger from '@/utils/logger'

/**
 * 设备指纹生成器类
 */
class DeviceFingerprint {
  cachedFingerprint: string | null
  constructor() {
    this.cachedFingerprint = null
  }

  /**
   * 生成设备ID
   */
  async generateDeviceId() {
    if (this.cachedFingerprint) {
      return this.cachedFingerprint
    }

    try {
      const components = await this.collectHardwareInfo() // 获取硬件信息
      const fingerprintString = JSON.stringify(components) // 序列化为字符串
      const hash = await this.hashString(fingerprintString) // 计算哈希

      this.cachedFingerprint = hash
      return hash
    } catch (error) {
      logger.error('生成设备ID失败', error)
      // 降级方案：使用 machineId 作为后备
      const fallbackId = await machineId()
      this.cachedFingerprint = `fallback_${fallbackId}`
      return this.cachedFingerprint
    }
  }

  /**
   * 收集硬件信息
   */
  async collectHardwareInfo() {
    const [machineIdValue, osInfoData, cpuInfo, memoryInfo, graphicsInfo] = await Promise.all([
      machineId().catch(() => 'unknown'),
      osInfo().catch<Systeminformation.OsData>(() => ({
        platform: 'unknown',
        arch: 'unknown'
      } as Systeminformation.OsData)),
      cpu().catch<Systeminformation.CpuData>(() => ({
        manufacturer: 'unknown',
        brand: 'unknown',
        cores: 0
      } as Systeminformation.CpuData)),
      mem().catch<Systeminformation.MemData>(() => ({
        total: 0,
      } as Systeminformation.MemData)),
      graphics().catch<Systeminformation.GraphicsData>(() => ({
      } as Systeminformation.GraphicsData))
    ])

    return {
      // 核心硬件信息（稳定）
      machineId: machineIdValue,
      platform: osInfoData!.platform,
      arch: osInfoData.arch,
      hostname: osInfoData.hostname,
      // 移除 MAC 地址
      // macAddress: networkInfo?.[0]?.mac || 'unknown',
      cpuModel: cpuInfo.manufacturer + ' ' + cpuInfo.brand,
      cpuCores: cpuInfo.cores,
      memory: memoryInfo.total,
      graphics: graphicsInfo.controllers?.[0]?.model || 'unknown',

      // 添加其他稳定标识符
      cpuPhysicalCores: cpuInfo.physicalCores,
      baseboardSerial: await this.getBaseboardSerial().catch(() => 'unknown'),
      diskSerial: await this.getDiskSerial().catch(() => 'unknown')
    }
  }

  async getBaseboardSerial() {
    const sysInfo = await system()
    return sysInfo.serial || sysInfo.uuid || 'unknown'
  }

  async getDiskSerial() {
    const disks = await diskLayout()
    if (disks.length > 0) {
      // 使用系统盘序列号
      return disks[0].serialNum || disks[0].serialNum || 'unknown'
    }
    return 'unknown'
  }

  /**
   * 获取设备信息
   * @returns {Promise<Object>} 设备信息对象
   */
  async getDeviceInfo() {
    const [osInfoData, screenInfo] = await Promise.all([
      osInfo().catch<Systeminformation.OsData>(() => ({} as Systeminformation.OsData)),
      this.getScreenInfo()
    ])

    return {
      name: osInfoData.hostname || 'Unknown Device',
      os: `${osInfoData.distro || ''} ${osInfoData.release || ''}`.trim(),
      hardware: await this.getHardwareSummary(),
      clientVersion: process.env.npm_package_version || '1.0.0',
      model: 'Desktop',
      cpu: (await cpu()).brand,
      memory: `${Math.round((await mem()).total / 1024 / 1024 / 1024)}GB`,
      screenResolution: screenInfo,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      language: Intl.DateTimeFormat().resolvedOptions().locale
    }
  }

  /**
   * 获取硬件摘要信息
   * @returns {Promise<string>} 硬件摘要
   * @private
   */
  async getHardwareSummary() {
    const [cpuData, memoryData] = await Promise.all([
      cpu().catch<Systeminformation.CpuData>(() => ({} as Systeminformation.CpuData)),
      mem().catch<Systeminformation.MemData>(() => ({} as Systeminformation.MemData))
    ])

    return `${cpuData.manufacturer || ''} ${cpuData.brand || ''}, ${Math.round(memoryData.total / 1024 / 1024 / 1024)}GB RAM`
  }

  /**
   * 获取屏幕信息
   * @private
   */
  async getScreenInfo() {
    // Electron 中可以通过 screen 模块获取
    const primaryDisplay = screen.getPrimaryDisplay()
    return `${primaryDisplay.size.width}x${primaryDisplay.size.height}`
  }

  /**
   * 对字符串进行哈希处理
   * @private
   */
  async hashString(str: string) {
    // 使用 SHA-256 哈希
    const encoder = new TextEncoder()
    const data = encoder.encode(str)
    const hashBuffer = await crypto.subtle.digest('SHA-256', data)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
  }
}

export default DeviceFingerprint

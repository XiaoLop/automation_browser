// core/LicenseManager.js
import DeviceFingerprint from '../Fingerprint/DeviceFingerprint.js';
import LicenseStorage from '../Storage/LicenseStorage.js';
import ApiClient from '../Network/ApiClient.js';
import logger from '@/utils/logger.js';


export type LicenseConfig = {
  apiBaseUrl: string;
  appVersion: string;
  licenseKey: string;
  checkInterval: number;
  offlineGracePeriod: number;
}


/**
 * 许可证管理器类
 */
class LicenseManager {
  config: LicenseConfig;
  deviceFingerprint: DeviceFingerprint;
  storage: LicenseStorage;
  apiClient: ApiClient;
  status: any;
  checkIntervalId: any;
  /**
   * 构造函数
   */
  constructor(config: LicenseConfig) {
    this.config = config;
    this.deviceFingerprint = new DeviceFingerprint();
    this.storage = new LicenseStorage();
    this.apiClient = new ApiClient(config.apiBaseUrl, config.appVersion);
    this.status = null;
    this.checkIntervalId = undefined;
  }

  /**
   * 初始化许可证管理器
   */
  async initialize() {
    // 加载本地存储的授权状态
    this.status = await this.storage.loadLicenseData();
    // 如果没有授权则查看环境变量是否有默认许可证
    if (!this.status?.isValid && this.config.licenseKey) {
      logger.info('使用默认许可证', this.config.licenseKey)
      await this.activateLicense(this.config.licenseKey);
    }
  }

  /**
   * 激活许可证
   */
  async activateLicense(licenseKey: string, requestData?: object) {
    try {
      const deviceId = await this.deviceFingerprint.generateDeviceId();
      const deviceInfo = await this.deviceFingerprint.getDeviceInfo();

      const activationRequest = {
        licenseKey: licenseKey.trim(),
        deviceId,
        deviceInfo,
        requestData: {
          appVersion: this.config.appVersion,
          userAgent: navigator.userAgent,
          activationReason: 'manual_activation',
          ...requestData
        }
      };

      const response = await this.apiClient.activateLicense(activationRequest);

      if (response.data?.success) {
        // 激活成功，更新本地状态
        const activation = response.data.activation;
        this.status = {
          isValid: true, // 激活成功后设为 true
          licenseKey: licenseKey.trim(), // 使用传入的 licenseKey
          status: activation?.isActive ? 'active' : 'inactive',
          validUntil: activation?.validUntil ? new Date(activation.validUntil) : undefined,
          lastValidation: new Date(),
          deviceId,
          activationId: activation?.id,
          activatedAt: activation?.activatedAt
        };
        await this.storage.saveLicenseData(this.status);
      }

      return response;
    } catch (error: any) {
      throw new Error(`Activation failed: ${error.message}`);
    }
  }

  /**
   * 验证许可证
   */
  async verifyLicense() {

    if (!this.status?.licenseKey) {
      throw new Error('没找到licenseKey');
    }

    try {
      logger.info('验证许可证')
      const response = await this.apiClient.verifyLicense({
        licenseKey: this.status.licenseKey
      });

      if (response.data?.valid) {
        logger.info('许可证验证成功')
        // 更新最后验证时间
        this.status.lastValidation = new Date();
        this.status.isValid = response.data.valid;
        await this.storage.saveLicenseData(this.status);
      } else {
        logger.info('许可证验证失败')
        // 验证失败，更新状态
        this.status.isValid = false;
        await this.storage.saveLicenseData(this.status);
        this.stopPeriodicValidation();
      }

      return response.data || {};
    } catch (error) {
      throw error;
    }
  }

  /**
   * 获取许可证状态
   * @returns {Object|null} 许可证状态对象或null
   */
  getLicenseStatus() {
    return this.status;
  }

  /**
   * 获取设备信息
   */
  async getDeviceInfo() {
    return await this.deviceFingerprint.getDeviceInfo();
  }

  /**
   * 停止定期验证
   * @private
   */
  stopPeriodicValidation() {
    if (this.checkIntervalId) {
      clearInterval(this.checkIntervalId);
      this.checkIntervalId = undefined;
    }
  }
}

export default LicenseManager;

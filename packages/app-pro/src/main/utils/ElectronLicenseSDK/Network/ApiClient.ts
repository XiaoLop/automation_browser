// network/ApiClient.js

import logger from "@/utils/logger";


type DeviceInfo = {
  name: string;
  os: string;
  hardware: string;
  clientVersion: string;
  requestData?: Object
};

type ActivateRequestData = {
  licenseKey: string;
  deviceId: string;
  deviceInfo: DeviceInfo;
};



/**
 * API客户端类
 */
class ApiClient {

  appVersion: string;
  baseUrl: string;
  /**
   * 构造函数
   */
  constructor(baseUrl: string, appVersion: string) {
    this.baseUrl = baseUrl;
    this.appVersion = appVersion;
  }

  /**
   * 激活许可证
   */
  async activateLicense(request:ActivateRequestData) {
    return this.makeRequest<ActivateRequestData>('/license/license/activate', 'POST', request);
  }

  /**
   * 验证许可证
   */
  async verifyLicense(request: { licenseKey: string  }) {
    return this.makeRequest<{licenseKey: string}>('/license/license/verify', 'POST', request);
  }

  /**
   * 发起网络请求
   * @private
   */
  async makeRequest<T>(endpoint:string, method:string, data: T) {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': `ElectronApp/${this.appVersion}`,
          'X-Client-Version': this.appVersion
        },
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const result = await response.json()
      return result;
    } catch (error: any) {
      throw new Error(`Network request failed: ${error.message}`);
    }
  }
}

export default ApiClient;

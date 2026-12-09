// storage/LicenseStorage.js
import { app } from 'electron';
import { promises, existsSync } from 'fs';
import { join, dirname } from 'path';
import crypto from 'crypto';
import { getCacheDir } from '@/utils/tools';


// TODO
type LicenseData = {
  isValid: boolean; // 是否有效
  licenseKey: string; // 许可证密钥
  status: 'active' | 'inactive'; // 状态
  validUntil: Date; // 有效期
  lastValidation: Date; // 最后验证时间
  deviceId: string; // 设备ID
  activationId: string; // 激活ID
  activatedAt: Date; // 激活时间
}

/**
 * 许可证存储管理器类
 */
class LicenseStorage {
  storagePath: string;
  encryptionKey: string;
  constructor() {
    this.storagePath = join(getCacheDir(), 'license.data');
    this.encryptionKey = this.getEncryptionKey();
  }

  /**
   * 保存许可证数据
   */
  async saveLicenseData(data: LicenseData) {
    const encryptedData = this.encrypt(JSON.stringify(data));

    if(!existsSync(dirname(this.storagePath))){
      await promises.mkdir(dirname(this.storagePath), { recursive: true })
    }

    await promises.writeFile(this.storagePath, encryptedData, 'utf8');
  }

  /**
   * 加载许可证数据
   */
  async loadLicenseData(): Promise<LicenseData | null> {
    try {
      const encryptedData = await promises.readFile(this.storagePath, 'utf8');
      const decryptedData = this.decrypt(encryptedData);
      const data = JSON.parse(decryptedData);

      // 将日期字符串转换回 Date 对象
      if (data) {
        if (data.lastValidation) {
          data.lastValidation = new Date(data.lastValidation);
        }
        if (data.validUntil) {
          data.validUntil = new Date(data.validUntil);
        }
        if (data.activatedAt) {
          data.activatedAt = new Date(data.activatedAt);
        }
      }

      return data;
    } catch (error) {
      return null;
    }
  }

  /**
   * 清除许可证数据
   */
  async clearLicenseData() {
    try {
      await promises.unlink(this.storagePath);
    } catch (error) {
      // 文件可能不存在，忽略错误
    }
  }

  /**
   * 加密文本
   */
  encrypt(text: string) {
    const algorithm = 'aes-256-ctr';
    const iv = crypto.randomBytes(16);
    const key = Buffer.from(this.encryptionKey, 'hex');
    const cipher = crypto.createCipheriv(algorithm, key, iv);

    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    return iv.toString('hex') + ':' + encrypted;
  }

  /**
   * 解密文本
   */
  decrypt(encryptedText: string) {
    const parts = encryptedText.split(':');
    if (parts.length !== 2) {
      throw new Error('Invalid encrypted data format');
    }

    const algorithm = 'aes-256-ctr';
    const iv = Buffer.from(parts[0], 'hex');
    const encrypted = parts[1];
    const key = Buffer.from(this.encryptionKey, 'hex');
    const decipher = crypto.createDecipheriv(algorithm, key, iv);

    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  }

  /**
   * 获取加密密钥
   */
  getEncryptionKey() {
    // 基于机器特征生成加密密钥
    const machineSpecific = app.getPath('userData') + process.platform + process.arch;
    return crypto.createHash('sha256').update(machineSpecific).digest('hex');
  }
}

export default LicenseStorage;

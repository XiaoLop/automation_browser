import { z } from 'zod'
import { browserManager } from '@automation/core'
import { Platforms } from '@/basManager/bas_config'

const DownloadSourceSchema = z.object({
  version: z.string(),
  downloadUrl: z.string(),
  fingerprintKey: z.string().default(''),
})

const VpnConfig = z.object({
  vpnLink: z.string('vpn接收的值不是字符串'),
  domainWhitelist: z.array(z.string()).default([])
})


const MetaSchemaBrowser = z.object({
  minDuration: z.number().min(0).default(40),
  maxDuration: z.number().min(0).default(180),
  adsSuccessLoadingRate: z.number().min(0).max(100),
  windowCount: z.number().min(1).default(10)
})

const MetaSchemaBas = z.object({
  minDuration: z.number().min(0).default(40),
  maxDuration: z.number().min(0).default(180),
  adsSuccessLoadingRate: z.number().min(0).max(100),
  windowCount: z.number().min(1).default(10),
  basTitle: z.string('basTitle接收的值不是字符串')
})


// 指纹浏览器配置
export const ScriptConfigBrowser = z.object({
  fingerprint: DownloadSourceSchema,
  websiteSource: DownloadSourceSchema,
  platform: z.enum(browserManager.scriptNames, 'platform接收的值不存在预设的脚本名称中'),
  vpn: VpnConfig,
  proxyList: z.array(z.string(), 'proxyList接收的值不是字符串数组').min(1, 'proxyList接收的值不能为空'),
  videoList: z.array(z.string(), 'videoList接收的值不是字符串数组').min(1, 'videoList接收的值不能为空'),
  meta: MetaSchemaBrowser
})

// BAS脚本配置
export const ScriptConfigBas = z.object({
  fingerprint: DownloadSourceSchema,
  websiteSource: DownloadSourceSchema,
  platform: z.enum(Platforms, 'platform接收的值不存在预设的脚本名称中'),
  vpn: VpnConfig,
  proxyList: z.array(z.string(), 'proxyList接收的值不是字符串数组').min(1, 'proxyList接收的值不能为空'),
  videoList: z.array(z.string(), 'videoList接收的值不是字符串数组').min(1, 'videoList接收的值不能为空'),
  meta: MetaSchemaBas
})


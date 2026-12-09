import axios, { AxiosRequestConfig } from 'axios'
import { SocksProxyAgent } from 'socks-proxy-agent'
import path from 'path'
import { fileURLToPath } from 'url'

/**
 * 随机生成32位整数
 */
export function generateRandomSeed() {
  return Math.floor(Math.random() * (4294967295 - 1000 + 1)) + 1000;
}

/**
 * 返回列表的随机元素
 * @param {Array} list 列表
 */
export function getRandomItem(list: any[]) {
  return list[Math.floor(Math.random() * list.length)]
}

/**
 * 返回随机数
 * @param min
 * @param max
 * @returns
 */
export function getRandomNumber(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

/**
 * 秒 --> 毫秒
 * @param second 秒
 */
export function secondToMillisecond(second: number) {
  return second * 1000
}

type proxyType = 'http' | 'https' | 'socks4' | 'socks5' | 'socks'

/**
 * 转换代理格式
 * @param {string} proxy 代理字符串
 * @param {string} type 代理类型
 * @description
 * 107.150.98.219:4436:5qFKkAuR5hFa:bYgKJ6Udkt6H
 * ->
 * 5qFKkAuR5hFa:bYgKJ6Udkt6H@107.150.98.219:4436
 */
export function convertProxyFormat(proxy: string, type: proxyType = 'socks5') {
  const [ip, port, username, password] = proxy.split(':')
  return `${type}://${username}:${password}@${ip}:${port}`
}

type IpapiCoData = {
  timezone: string
}

type IpwhoIsData = {
  timezone: {
    id: string
  }
}

// 处理不同时区api响应
const handleTimezoneResponses = {
  // 'https://ipapi.co/json/': (data: IpapiCoData) => data.timezone,
  'https://ipwho.is/': (data: IpwhoIsData) => data.timezone.id
}

/**
 * 获取时区
 */
export function getTimezone(proxy?: string) {
  const apiUrls = Object.keys(handleTimezoneResponses) as (keyof typeof handleTimezoneResponses)[]
  const agent = proxy && new SocksProxyAgent(proxy)
  return new Promise<string>((resolve, reject) => {
    for (const apiUrl of apiUrls) {
      const handleResponse = handleTimezoneResponses[apiUrl]
      const options: AxiosRequestConfig = {
        httpsAgent: agent,
        httpAgent: agent,
        proxy: false,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      }
      axios
        .get(apiUrl, options)
        .then((response) => {
          const data = response.data
          const timezone = handleResponse(data)
          resolve(timezone)
        })
        .catch((error) => {
          reject(error)
        })
    }
  })
}

type CommandParamsReturnType<T extends 'array' | 'string'> =
  T extends 'array' ? string[] : string;


/**
 * 生成命令参数
 * @param args 参数
 *
 * @description
 * { a:1 } ===> --a=1
 */
export function generateCommandParams<T extends Record<string, any>, U extends 'array' | 'string' = 'array'>(
  args: T,
  type: U = 'array' as U
): CommandParamsReturnType<U> {
  const result: string[] = []

  for (const key in args) {
    if (Object.prototype.hasOwnProperty.call(args, key)) {
      const value = args[key]
      if (value !== undefined && value !== null) {
        result.push(`--${key}=${value}`)
      }
    }
  }

  return (type === 'array' ? result : result.join(' ')) as CommandParamsReturnType<U>
}

/**
 * 解析命令参数
 * @param args 命令参数
 * @param type 参数类型
 * @description
 * [ '--a=1', '--b=2'  ] ===> { a: '1', b: '2' }
 */
export function parseCommandParams<T>(
  args: string[]
): T {
  const result: Record<string, string> = {}

  for (const arg of args) {
    const [key, value] = arg.split('=')
    if (key && value) {
      result[key.match(/--(.*)/)?.[1] || key] = value
    }
  }
  return result as T
}


declare const __AUTO_CORE_ENV__: boolean

/**
 * 是否是开发环境
 */
export function isDev() {
  // 使用 try-catch 来处理未定义的情况
  try {
    return !__AUTO_CORE_ENV__;
  } catch (e) {
    return true;
  }
}



const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)


/**
 * 返回 workers 启动路径
 */
export function getWorkersPath() {
  const extname = isDev() ? 'ts' : 'js'
  if(isDev()){
    return path.join(__dirname, `../workers/index.${extname}`)
  }else {
    return path.join(__dirname, `./workers/index.${extname}`)
  }
}

type BrowserBrand = 'Chrome' | 'Edge' | 'Opera' | 'Vivaldi' | 'Chromium'

export function generateBrowserVersion(brand: BrowserBrand = 'Chromium', major = 144) {
    const build = Math.floor(Math.random() * 9000) + 1000;
    const patch = Math.floor(Math.random() * 200);

    const versions = {
        Chrome: `${major}.0.${build}.${patch}`,
        Edge: `${major}.0.${build}.${patch}`,
        Opera: `${major}.0.${build}.${patch}`,
        Vivaldi: `${major}.0.${build}.${patch}`,
        Chromium: `${major}.0.${build}.${patch}`
    };

    return versions[brand] || `${major}.0.${build}.${patch}`;
}

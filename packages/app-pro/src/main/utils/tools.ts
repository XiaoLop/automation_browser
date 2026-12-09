import fs from "fs";
import path from "path";
import { is } from '@electron-toolkit/utils'
import { app } from 'electron'


/**
 * 读取文件内容转为列表
 * @param {string} filePath 文件路径
 */
export async function readFileToList(filePath: string) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`文件 ${filePath} 不存在`);
  }
  return await fs.promises.readFile(filePath, "utf-8").then((data) =>
    data
      .split("\n")
      .map((item) => item.replace("\r", ""))
      .filter((item) => item.trim() !== ""),
  );
}


/**
 * 返回列表的随机元素
 * @param {Array} list 列表
 */
export function getRandomItem(list: any[]) {
  return list[Math.floor(Math.random() * list.length)];
}


/**
 * 获取静态资源目录
 */
export function getResourcesDir(filePath:string) {
  if (is.dev) {
    // 开发环境返回当前目录下的resources目录
    return path.join(process.cwd(), 'resources', filePath)
  }
  // 生成环境返回当前目录下的resources目录
  return path.join(path.dirname(process.execPath), './resources', filePath)
}


/**
 * 获取缓存文件目录
 */
export function getCacheDir() {
  if (is.dev) {
    // 开发环境返回当前目录下的cache目录
    return path.join(process.cwd(), 'cache')
  }
  // 生成环境返回用户数据目录下的automation_browser目录
  return path.join(app.getPath('userData'),'automation_browser')
}


/**
 * 获取脚本配置
 */
export async function getConfig() {

  const configPath = path.join(is.dev ? process.cwd() : path.dirname(process.execPath),'./cache', './config.json')

  // 文件不存在创建
  if (!fs.existsSync(configPath)) {

    // 创建缓存文件目录
    await fs.promises.mkdir(path.join(is.dev ? process.cwd() : path.dirname(process.execPath),'./cache'), { recursive: true })
    // 创建文件
    await fs.promises.writeFile(configPath, JSON.stringify({}))
  }

  const configFile = await fs.promises.readFile(configPath)
  return JSON.parse(configFile.toString())
}

/**
 * 设置脚本配置
 */
export async function setConfig(config: any) {
  await fs.promises.writeFile(path.join(is.dev ? process.cwd() : path.dirname(process.execPath), './cache', './config.json'), JSON.stringify(config))
}


/**
 * 获取外部资源路径
 * @param filePath 文件路径
 * @returns
 */
export function getExternalResourcesPath(filePath: string) {
  if (app.isPackaged) {
    // 打包后
    return path.join(
      process.resourcesPath,
      filePath
    )
  }

  // 开发环境
  return path.join(
    app.getAppPath(),
    '../../resources',
    filePath
  )
}

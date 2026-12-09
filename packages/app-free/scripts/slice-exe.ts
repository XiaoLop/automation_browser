import yaml from 'js-yaml'
import path from 'path'
import fs from 'fs'
import crypto from 'crypto'

type LatestType = {
  version: string
  path: string
  files: [
    {
      url: string
      sha512: string[]
      size: number
    }
  ]
  releaseDate: string
}


// 生成hash
function generateHash(buffer: Buffer) {
  const hash = crypto.createHash('sha512').update(buffer).digest('hex')
  return hash
}


// 解析打包后的latest.yml文件
async function parseLatestYml(): Promise<LatestType> {
  const ymlPath = path.join(process.cwd(), './release/latest.yml')
  const ymlContent = await fs.promises.readFile(ymlPath, 'utf-8')
  return yaml.load(ymlContent) as LatestType
}


// 切片指定的文件
async function sliceFile(filePath: string, sliceSize: number, sliceDir: string) {
  const fileStream = fs.createReadStream(filePath, {
    highWaterMark: sliceSize, // 每次读取的字节数
  })
  const sliceNames = []
  let index = 0
  for await (const chunk of fileStream) {
    const sliceName = `${generateHash(chunk)}.slice`
    const sliceFilePath = path.join(sliceDir, sliceName)
    await fs.promises.writeFile(sliceFilePath, chunk)
    sliceNames.push(sliceName)
    index++
  }
  return sliceNames
}




async function main() {
  const latestData = await parseLatestYml()
  const sliceSize = 1024 * 1024 * 50 // 切片大小 50MB

  // 创建切片目录
  const sliceDir = path.join(process.cwd(), './release/slices')
  // 先清空切片目录的内容
  await fs.promises.rm(sliceDir, { recursive: true, force: true })
  if (!fs.existsSync(sliceDir)) {
    await fs.promises.mkdir(sliceDir, { recursive: true })
  }

  const sliceNames = await sliceFile(path.join(process.cwd(), './release', latestData.path), sliceSize, sliceDir)

  const newLatestData = {
    ...latestData,
    slices: sliceNames
  }

  // 写入新的latest.yml文件
  await fs.promises.writeFile(path.join(process.cwd(), './release/latest.yml'), yaml.dump(newLatestData))

}

main()

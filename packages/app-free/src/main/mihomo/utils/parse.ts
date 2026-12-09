import * as uuid from 'uuid'


type Hysteria2Node = {
  name: string
  type: 'hysteria2'
  server: string
  port: number
  password: string
  sni?: string
  'skip-cert-verify'?: boolean
}

/**
 * 解析hysteria2链接
 * @param url Hysteria2链接
 * @returns 解析后的对象
 */
function parseHysteria2Url(url:string) {
  const u = new URL(url)

  if (u.protocol !== 'hysteria2:') {
    throw new Error('Not a hysteria2 URL')
  }

  const name = decodeURIComponent(u.hash.replace('#', '')) + uuid.v4() || 'hysteria2'
  const server = u.hostname
  const port = Number(u.port)
  const password = decodeURIComponent(u.username)

  const insecure = u.searchParams.get('insecure')
  const sni = u.searchParams.get('sni')

  const config: Hysteria2Node = {
    name,
    type: 'hysteria2',
    server,
    port,
    password
  }

  if (sni) {
    config.sni = sni
  }

  if (insecure === '1' || insecure === 'true') {
    config['skip-cert-verify'] = true
  }

  return config
}

/**
 * 将Hysteria2配置转换为yaml格式
 * @param config Hysteria2配置对象
 * @returns YAML格式的字符串
 */
function hysteria2ToYaml(config: Hysteria2Node) {
  return (
    `- name: "${config.name}"
  type: ${config.type}
  server: ${config.server}
  port: ${config.port}
  password: ${config.password}` +
    (config.sni ? `\n  sni: ${config.sni}` : '') +
    (config['skip-cert-verify'] ? `\n  skip-cert-verify: true` : '')
  )
}

/**
 * 将Hysteria2链接转为yaml格式
 * @param url Hysteria2链接
 * @returns 解析后的对象
 */
function parseHysteria2ToYaml(url:string) {
  const node = parseHysteria2Url(url)
  return {
    yaml: hysteria2ToYaml(node),
    name: node.name
  }
}


type WireguardNode = {
  name: string
  type: 'wireguard'
  udp?: boolean
  ip?: string
  ipv6?: string
  dns?: string[]
  'remote-dns-resolve'?: boolean
  'private-key'?: string
  'public-key'?: string
  server?: string
  port?: number
}

/**
 * 解析Wireguard配置 -> Mihomo节点
 * @returns Mihomo节点对象
 */
function wireguardToMihomo(wgText:string):WireguardNode  {
  const result: WireguardNode  = {
    name: `wg-${Math.random().toString(36).slice(2, 10)}`,
    type: 'wireguard',
    udp: true
  }

  const lines = wgText
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'))

  let section = ''

  for (const line of lines) {
    if (line === '[Interface]') {
      section = 'interface'
      continue
    }
    if (line === '[Peer]') {
      section = 'peer'
      continue
    }

    const idx = line.indexOf('=')
    if (idx === -1) continue
    let key = line.slice(0, idx).trim()
    let value = line.slice(idx + 1).trim()

    // 清理 Base64 空格换行
    if (key === 'PrivateKey' || key === 'PublicKey') {
      value = value.replace(/\s+/g, '')
      // 自动补齐末尾 =
      if (value.length % 4 !== 0) {
        value = value + '='.repeat(4 - (value.length % 4))
      }
    }

    if (section === 'interface') {
      if (key === 'PrivateKey') result['private-key'] = value
      if (key === 'Address') {
        const addrs = value.split(',').map((v) => v.trim())
        for (const addr of addrs) {
          const clean = addr.split('/')[0].trim()
          if (clean.includes('.')) result.ip = clean
          else if (clean.includes(':')) result.ipv6 = clean
        }
      }
      if (key === 'DNS') {
        result['remote-dns-resolve'] = true
        result.dns = value.split(',').map((v) => v.trim())
      }
    }

    if (section === 'peer') {
      if (key === 'PublicKey') result['public-key'] = value
      if (key === 'Endpoint') {
        let server = value
        let port = 51820
        // IPv6 Endpoint: [fd00::1]:51820
        const match = value.match(/^\[(.+)\]:(\d+)$/)
        if (match) {
          server = match[1]
          port = Number(match[2])
        } else if (value.includes(':')) {
          const parts = value.split(':')
          port = Number(parts.pop())
          server = parts.join(':')
        }
        result.server = server
        result.port = port
      }
    }
  }

  return result
}

function wireguardToYaml(obj: WireguardNode, indent = 1) {
  const space = '  '.repeat(indent)
  const yaml = Object.entries(obj)
    .map(([k, v]) => {
      if (Array.isArray(v)) {
        return `${space}${k}:\n${v.map((i) => `${space}  - ${i}`).join('\n')}`
      }
      return `${k === 'name' ? '-' + space.substring(0, space.length - 1) : space}${k}: ${v}`
    })
    .join('\n')

  return yaml
}

function parseWireguardToYaml(link:string) {
  const result = wireguardToMihomo(link)
  return {
    name: result.name,
    yaml: wireguardToYaml(result)
  }
}

/**
 * 解析链接  支持 wireguard 和 hysteria2
 */
export function parseLink(link:string) {
  switch (true) {
    case link.startsWith('hysteria2://'):
      return parseHysteria2ToYaml(link)
    case link.startsWith('[Interface]'):
      return parseWireguardToYaml(link)
    default:
      throw new Error('不支持的链接格式')
  }
}

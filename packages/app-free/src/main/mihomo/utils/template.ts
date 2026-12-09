import { parseLink } from './parse.js'

export function linksToTemplate(links: string[], domainWhitelist: string[] = []) {
  const nodes = links.map(parseLink)

  const rules = [
    ...new Set([
      'GEOIP,CN,DIRECT',
      'MATCH,AUTO',
      'IP-CIDR,115.29.204.122/32,DIRECT',
      'DOMAIN,remote.szymadcloud.com,DIRECT',
      ...domainWhitelist.map(domain => `DOMAIN,${domain},DIRECT`)
    ])
  ]

  const configStr = `port: 7890
socks-port: 7891
allow-lan: false
mode: rule
log-level: info

tun:
  enable: true
  device: mihomo
  stack: system
  auto-route: true
  auto-redir: false
  dns-hijack:
    - 198.18.0.1:53

dns:
  enable: true
  ipv6: false
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  nameserver:
    - 223.5.5.5
    - 114.114.114.114
  fallback:
    - 1.1.1.1
    - 8.8.4.4
  fallback-filter:
    geoip: true
    geoip-code: CN

proxies:
${nodes.map((node) => node.yaml).join('\n')}
proxy-groups:
  - name: AUTO
    type: fallback
    url: http://www.gstatic.com/generate_204
    interval: 300
    proxies:
        ${nodes.map((node) => `- ${node.name}`).join('\n        ')}

rules:
  ${rules.map((rule) => `- ${rule}`).join('\n  ')}
`
  return configStr
}

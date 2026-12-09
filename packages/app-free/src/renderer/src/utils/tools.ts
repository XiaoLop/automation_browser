

// 格式化时间
export const formatTime = (): string => {
  const now = new Date()
  return now.toLocaleTimeString('zh-CN', { hour12: false })
}

import { ref } from 'vue'

export const isRunning = ref(false)
export const startTime = ref<number | null>(null)
export const timer = ref<NodeJS.Timeout | null>(null)



export const runTime = ref(0)

// 启动脚本
const start = () => {
  isRunning.value = true
  startTime.value = Date.now()
  timer.value && clearInterval(timer.value)
  timer.value = setInterval(() => {
    // 触发 computed 更新
    runTime.value = Math.floor((Date.now() - startTime.value!) / 1000)
  }, 1000)
}

// 停止脚本
const stop = () => {
  isRunning.value = false
  if (timer.value) {
    clearInterval(timer.value)
    timer.value = null
  }
}

export function updateScriptStatus(data: { state: 'running' | 'stopped' }) {
  if (data.state === 'running') {
    start()
  } else {
    stop()
  }
}

<template>
  <div class="card bg-base-100 shadow-xl h-full flex flex-col min-h-0">
    <div class="card-body flex flex-col h-full overflow-hidden min-h-0">
      <h2 class="card-title text-lg font-bold mb-4 shrink-0">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        日志查看器
      </h2>

      <!-- 日志列表 -->
      <div class="flex-1 min-h-0 overflow-y-auto bg-base-200 rounded-lg p-4" ref="logContainer">
        <div v-if="logs.length === 0" class="flex items-center justify-center h-full text-base-content/40">
          <div class="text-center">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-16 w-16 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p>暂无日志</p>
          </div>
        </div>

        <div v-else class="space-y-1">
          <div
            v-for="(log, index) in filteredLogs"
            :key="index"
            class="p-2 rounded-lg text-sm"
            :class="getLogRowClass(log.level)"
          >
            <div class="flex items-center gap-2 mb-1">
              <span class="badge badge-xs" :class="getLogBadgeClass(log.level)">
                {{ log.level.toUpperCase() }}
              </span>
              <span class="text-xs opacity-70">{{ log.time }}</span>
            </div>
            <div class="font-mono text-sm break-all">{{ log.message }}</div>
            <div v-if="log.meta" class="text-xs opacity-70 mt-1 font-mono">
              {{ JSON.stringify(log.meta) }}
            </div>
          </div>
        </div>
      </div>

      <!-- 日志过滤 -->
      <div class="shrink-0 mt-4 flex gap-2">
        <button
          v-for="level in ['all', 'error', 'warn', 'debug', 'info']"
          :key="level"
          class="btn btn-xs"
          :class="filterLevel === level ? 'btn-primary' : 'btn-ghost'"
          @click="filterLevel = level"
        >
          {{ level.toUpperCase() }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'

interface LogItem {
  level: string
  message: string
  meta?: Object
  time: string
}

interface Props {
  logs: LogItem[]
}

const props = defineProps<Props>()

const filterLevel = ref<string>('all')
const logContainer = ref<HTMLElement | null>(null)

// 过滤后的日志
const filteredLogs = computed(() => {
  if (filterLevel.value === 'all') {
    return props.logs
  }
  return props.logs.filter(log => log.level === filterLevel.value)
})

// 获取日志行样式
const getLogRowClass = (level: string): string => {
  const classMap: Record<string, string> = {
    error: 'bg-error/10 border-l-4 border-error',
    warn: 'bg-warning/10 border-l-4 border-warning',
    debug: 'bg-info/10 border-l-4 border-info',
    info: 'bg-success/10 border-l-4 border-success'
  }
  return classMap[level] || 'bg-base-300'
}

// 获取日志徽章样式
const getLogBadgeClass = (level: string): string => {
  const classMap: Record<string, string> = {
    error: 'badge-error',
    warn: 'badge-warning',
    debug: 'badge-info',
    info: 'badge-success'
  }
  return classMap[level] || 'badge-neutral'
}


// 监听日志变化，自动滚动到底部
watch(() => props.logs.length, async () => {
  await nextTick()
  if (logContainer.value) {
    logContainer.value.scrollTop = logContainer.value.scrollHeight
  }
})
</script>

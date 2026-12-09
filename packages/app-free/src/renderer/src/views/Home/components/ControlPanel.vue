<template>
  <div class="card bg-base-100 shadow-xl shrink-0">
    <div class="card-body">

      <!-- 运行时长 -->
      <div class="stats shadow w-full mt-2">
        <div class="stat">
          <div class="stat-title">运行时长</div>
          <div class="stat-value text-primary font-mono">{{ formattedDuration }}</div>
        </div>
      </div>

      <!-- 运行状态指示 -->
      <div class="mt-2 flex items-center justify-center gap-2">
        <span class="text-sm text-base-content/60">当前状态:</span>
        <span class="badge" :class="isRunning ? 'badge-success' : 'badge-neutral'">
          {{ isRunning ? '运行中' : '已停止' }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  isRunning: boolean
  runTime: number | null,
}

const props = defineProps<Props>()

// 格式化时长显示 HH:MM:SS
const formattedDuration = computed(() => {
  if (!props.runTime) return '00:00:00'
  const seconds = props.runTime
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
})
</script>

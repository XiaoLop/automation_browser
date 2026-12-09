<template>
  <div class="card bg-base-100 shadow-xl shrink-0">
    <div class="card-body">
      <h2 class="card-title text-lg font-bold mb-4">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
        日志统计
      </h2>

      <div class="stats stats-horizontal shadow w-full">
        <!-- Error 统计 -->
        <div class="stat">
          <div class="stat-title text-error">Error</div>
          <div class="stat-value text-error">{{ stats.error }}</div>
          <div class="stat-desc">错误日志</div>
        </div>

        <!-- Info 统计 -->
        <div class="stat">
          <div class="stat-title text-success">Info</div>
          <div class="stat-value text-success">{{ stats.info }}</div>
          <div class="stat-desc">信息日志</div>
        </div>

        <!-- Warn 统计 -->
        <div class="stat">
          <div class="stat-title text-warning">warn</div>
          <div class="stat-value text-warning">{{ stats.warn }}</div>
          <div class="stat-desc">警告日志</div>
        </div>

        <!-- Debug 统计 -->
        <div class="stat">
          <div class="stat-title text-info">Debug</div>
          <div class="stat-value text-info">{{ stats.debug }}</div>
          <div class="stat-desc">调试日志</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  stats: {
    error: number
    warn: number
    debug: number
    info: number
  }
}

const props = defineProps<Props>()
</script>

<style scoped>
.stat-value {
  font-size: 1.5rem;
}

.stat{
  padding: 0.5rem;
}
</style>

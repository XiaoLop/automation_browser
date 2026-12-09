<template>
  <div class="logger-container">
    <!-- 日志统计 -->
    <div class="stats-panel">
      <div class="stat-item error">
        <div class="stat-label">Error</div>
        <div class="stat-value">{{ stats.error }}</div>
      </div>
      <div class="stat-item warn">
        <div class="stat-label">Warn</div>
        <div class="stat-value">{{ stats.warn }}</div>
      </div>
      <div class="stat-item info">
        <div class="stat-label">Info</div>
        <div class="stat-value">{{ stats.info }}</div>
      </div>
      <div class="stat-item debug">
        <div class="stat-label">Debug</div>
        <div class="stat-value">{{ stats.debug }}</div>
      </div>
    </div>

    <!-- 实时日志列表 -->
    <div class="log-list" ref="logListRef">
      <div
        v-for="(log, index) in loggerList"
        :key="index"
        :class="['log-item', log.level]"
      >
        <div class="log-header">
          <span class="log-level">{{ log.level.toUpperCase() }}</span>
          <span class="log-time">{{ formatTime(log.time) }}</span>
        </div>
        <div class="log-message">{{ log.message }}</div>
        <div v-if="log.meta" class="log-meta">
          <pre>{{ JSON.stringify(log.meta, null, 2) }}</pre>
        </div>
      </div>
      <div v-if="loggerList.length === 0" class="empty-state">
        暂无日志
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import { loggerList, stats } from '@/utils/loggerManganer'

const logListRef = ref<HTMLElement | null>(null)

// 格式化时间（简单模拟，实际可以使用真实时间戳）
const formatTime = (now: Date) => {
  return now.toLocaleTimeString('zh-CN', { hour12: false })
}

// 自动滚动到底部
watch(
  () => loggerList.value.length,
  () => {
    nextTick(() => {
      if (logListRef.value) {
        logListRef.value.scrollTop = logListRef.value.scrollHeight
      }
    })
  }
)
</script>

<style scoped>
.logger-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #1e1e1e;
  color: #d4d4d4;
}

/* 统计面板 */
.stats-panel {
  display: flex;
  gap: 16px;
  padding: 16px;
  background: #252526;
  border-bottom: 1px solid #3e3e42;
  flex-shrink: 0;
  position: sticky;
  top: 0;
  z-index: 10;
}

.stat-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12px;
  border-radius: 8px;
  min-width: 80px;
}

.stat-item.error {
  background: rgba(244, 67, 54, 0.15);
  border: 1px solid rgba(244, 67, 54, 0.3);
}

.stat-item.warn {
  background: rgba(255, 152, 0, 0.15);
  border: 1px solid rgba(255, 152, 0, 0.3);
}

.stat-item.info {
  background: rgba(76, 175, 80, 0.15);
  border: 1px solid rgba(76, 175, 80, 0.3);
}

.stat-item.debug {
  background: rgba(33, 150, 243, 0.15);
  border: 1px solid rgba(33, 150, 243, 0.3);
}

.stat-label {
  font-size: 12px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 4px;
}

.stat-item.error .stat-label {
  color: #f44336;
}

.stat-item.warn .stat-label {
  color: #ff9800;
}

.stat-item.info .stat-label {
  color: #4caf50;
}

.stat-item.debug .stat-label {
  color: #2196f3;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
}

.stat-item.error .stat-value {
  color: #f44336;
}

.stat-item.warn .stat-value {
  color: #ff9800;
}

.stat-item.info .stat-value {
  color: #4caf50;
}

.stat-item.debug .stat-value {
  color: #2196f3;
}

/* 日志列表 */
.log-list {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.log-list::-webkit-scrollbar {
  width: 8px;
}

.log-list::-webkit-scrollbar-track {
  background: #1e1e1e;
}

.log-list::-webkit-scrollbar-thumb {
  background: #424242;
  border-radius: 4px;
}

.log-list::-webkit-scrollbar-thumb:hover {
  background: #555;
}

.log-item {
  padding: 10px 12px;
  border-radius: 6px;
  border-left: 3px solid;
  background: #2d2d30;
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 13px;
}

.log-item.error {
  border-left-color: #f44336;
  background: rgba(244, 67, 54, 0.08);
}

.log-item.warn {
  border-left-color: #ff9800;
  background: rgba(255, 152, 0, 0.08);
}

.log-item.info {
  border-left-color: #4caf50;
  background: rgba(76, 175, 80, 0.08);
}

.log-item.debug {
  border-left-color: #2196f3;
  background: rgba(33, 150, 243, 0.08);
}

.log-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 6px;
}

.log-level {
  font-size: 11px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 4px;
  text-transform: uppercase;
}

.log-item.error .log-level {
  background: rgba(244, 67, 54, 0.2);
  color: #f44336;
}

.log-item.warn .log-level {
  background: rgba(255, 152, 0, 0.2);
  color: #ff9800;
}

.log-item.info .log-level {
  background: rgba(76, 175, 80, 0.2);
  color: #4caf50;
}

.log-item.debug .log-level {
  background: rgba(33, 150, 243, 0.2);
  color: #2196f3;
}

.log-time {
  font-size: 11px;
  color: #888;
}

.log-message {
  color: #d4d4d4;
  word-break: break-word;
  line-height: 1.5;
}

.log-meta {
  margin-top: 8px;
  padding: 8px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 4px;
  font-size: 12px;
  color: #aaa;
  overflow-x: auto;
}

.log-meta pre {
  margin: 0;
  white-space: pre-wrap;
  word-break: break-word;
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #666;
  font-size: 14px;
}
</style>

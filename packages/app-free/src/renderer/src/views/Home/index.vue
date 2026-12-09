<template>
  <div class="grid grid-cols-10 gap-4 p-0.5 h-screen overflow-hidden">
    <!-- 左侧区域 (30%) -->
    <div class="col-span-3 flex flex-col gap-4 min-h-0">
      <DeviceInfo :device-name="deviceInfo.hostName" :mac="deviceInfo.mac" :status="deviceInfo.status" />
      <ControlPanel :is-running="isRunning" :runTime="runTime" />

      <!-- 版本信息 -->
      <div v-if="version !== ''" class="mt-2 flex items-center justify-center gap-2">
        <span class="text-sm text-base-content/30">版本信息:</span>
        <span>
          v{{ version }}
        </span>
      </div>

    </div>

    <!-- 右侧区域 (70%) -->
    <div class="col-span-7 flex flex-col gap-4 min-h-0">
      <LogStats :stats="loggerStats" />
      <LogViewer :logs="loggerList" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { deviceInfo, updateDeviceInfo } from '@/hooks/deviceInfo'
import { loggerList, loggerStats } from '@/hooks/loggerManganer'
import { isRunning, runTime } from '@/hooks/scriptStatus'
import { initDevice } from '@/ipc/system'
import DeviceInfo from './components/DeviceInfo.vue'
import ControlPanel from './components/ControlPanel.vue'
import LogStats from './components/LogStats.vue'
import LogViewer from './components/LogViewer.vue'
import { getVersion } from '@/ipc/system'
import { ref } from 'vue'

const version = ref('')

// 初始化设备
initDevice().then(res => {
  updateDeviceInfo(res.data)
})



getVersion().then(res => {
  version.value = res.data.version
})

</script>

<style scoped>
/* 确保容器占满整个视口高度 */
:deep(.grid) {
  min-height: 100vh;
}
</style>

<template>
  <div class="card bg-base-100 shadow-xl shrink-0">
    <div class="card-body">
      <h2 class="card-title text-lg font-bold mb-2">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
        </svg>
        {{ deviceName ||  '未知' }}
      </h2>



      <!-- 二维码 -->
      <div class="flex justify-center">
        <div class="avatar">
          <div class="rounded-lg bg-white p-2 w-40">
            <img v-if="qrCodeUrl" :src="qrCodeUrl" alt="QR Code" />
            <div v-else class="w-full h-full flex items-center justify-center text-gray-400">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-16 w-16" fill="none" viewBox="0 0 24 24"
                stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <!-- MAC 地址 -->
      <div class="font-mono text-center text-lg bg-base-200 rounded-lg whitespace-nowrap overflow-hidden text-ellipsis">{{ mac ||
        '获取中...' }}</div>

      <!-- 设备状态 -->
      <div class="flex items-center justify-between mt-4">
        <span class="text-sm text-base-content/60">设备状态</span>
        <div class="badge" :class="statusBadgeClass">
          <span v-if="status === 1" class="flex items-center gap-1">
            <span class="w-2 h-2 rounded-full bg-current animate-pulse"></span>
            在线
          </span>
          <span v-else class="flex items-center gap-1">
            <span class="w-2 h-2 rounded-full bg-current"></span>
            离线
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watchEffect, onMounted } from 'vue'
import QRCode from 'qrcode'

interface Props {
  deviceName: string
  mac: string
  status: number // 0: 离线, 1: 在线
}

const props = defineProps<Props>()

const qrCodeUrl = ref<string>('')

// 状态徽章样式
const statusBadgeClass = computed(() => {
  return props.status === 1 ? 'badge-success' : 'badge-error'
})

// 生成二维码
const generateQRCode = async (text: string) => {
  if (!text) {
    qrCodeUrl.value = ''
    return
  }
  try {
    qrCodeUrl.value = await QRCode.toDataURL(text, {
      width: 128,
      margin: 1,
      color: {
        dark: '#000000',
        light: '#ffffff'
      }
    })
  } catch (error) {
    console.error('生成二维码失败:', error)
    qrCodeUrl.value = ''
  }
}

// 监听 MAC 地址变化
watchEffect(() => {
  const params  = new URLSearchParams({
    mac: props.mac,
    deviceName: props.deviceName
  })
  generateQRCode(params.toString())
})

onMounted(() => {
  if (props.mac) {
    generateQRCode(props.mac)
  }
})
</script>

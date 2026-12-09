<template>
  <div class="script-container">
    <div class="script-header">
      <h2>脚本配置</h2>
    </div>

    <form @submit.prevent="handleSubmit" class="script-form">
      <div class="form-grid">
        <!-- 平台选择 -->
        <div class="form-group">
          <label for="platform">
            平台 <span class="required">*</span>
          </label>
          <select id="platform" v-model="formData.platform" class="form-select" :class="{ 'error': errors.platform }">
            <option value="">请选择平台</option>
            <option v-for="p in platforms" :key="p" :value="p">{{ p }}</option>
          </select>
          <span v-if="errors.platform" class="error-message">{{ errors.platform }}</span>
        </div>

        <!-- 无头模式 -->
        <div class="form-group switch-group">
          <label for="headless" class="form-label">
            无头模式
          </label>
          <div class="switch-container">
            <div class="switch-wrapper">
              <input id="headless" v-model="formData.headless" type="checkbox" class="switch-input" />
              <label for="headless" class="switch-slider"></label>
            </div>
            <span class="switch-hint">开启后浏览器将在后台运行</span>
          </div>
        </div>

        <!-- 线程数 -->
        <div class="form-group">
          <label for="threadCount">
            线程数 <span class="required">*</span>
          </label>
          <input id="threadCount" v-model.number="formData.threadCount" type="number" min="1" max="50"
            class="form-input" :class="{ 'error': errors.threadCount }" />
          <span v-if="errors.threadCount" class="error-message">{{ errors.threadCount }}</span>
        </div>

        <!-- 页面加载时间 -->
        <div class="form-group">
          <label for="pageLoading">
            页面加载时间(秒) <span class="required">*</span>
          </label>
          <input id="pageLoading" v-model.number="formData.pageLoading" type="number" min="1000" max="60000" step="1000"
            class="form-input" :class="{ 'error': errors.pageLoading }" />
          <span v-if="errors.pageLoading" class="error-message">{{ errors.pageLoading }}</span>
        </div>

        <!-- 视频路径 -->
        <div class="form-group full-width">
          <label for="videoPath">
            视频路径 <span class="required">*</span>
          </label>
          <div class="input-with-btn">
            <input id="videoPath" v-model="formData.videoPath" type="text" readonly class="form-input readonly"
              :class="{ 'error': errors.videoPath }" placeholder="请选择视频文件路径" />
            <button type="button" class="btn-select" @click="selectVideoFile">选择</button>
          </div>
          <span v-if="errors.videoPath" class="error-message">{{ errors.videoPath }}</span>
        </div>

        <!-- 代理路径 -->
        <div class="form-group full-width">
          <label for="proxyPath">
            代理路径 <span class="required">*</span>
          </label>
          <div class="input-with-btn">
            <input id="proxyPath" v-model="formData.proxyPath" type="text" readonly class="form-input readonly"
              :class="{ 'error': errors.proxyPath }" placeholder="请选择代理文件路径" />
            <button type="button" class="btn-select" @click="selectProxyFile">选择</button>
          </div>
          <span v-if="errors.proxyPath" class="error-message">{{ errors.proxyPath }}</span>
        </div>

        <!-- 网站来源路径 -->
        <div class="form-group full-width">
          <label for="refererPath">
            网站来源路径 <span class="required">*</span>
          </label>
          <div class="input-with-btn">
            <input id="refererPath" v-model="formData.refererPath" type="text" readonly class="form-input readonly"
              :class="{ 'error': errors.refererPath }" placeholder="请选择网站来源文件路径" />
            <button type="button" class="btn-select" @click="selectRefererFile">选择</button>
          </div>
          <span v-if="errors.refererPath" class="error-message">{{ errors.refererPath }}</span>
        </div>


        <!-- 最小浏览时长 -->
        <div class="form-group">
          <label for="minViewingDuration">
            最小浏览时长(秒) <span class="required">*</span>
          </label>
          <input id="minViewingDuration" v-model.number="formData.minViewingDuration" type="number" min="1" max="300"
            step="1" class="form-input" :class="{ 'error': errors.minViewingDuration }" />
          <span v-if="errors.minViewingDuration" class="error-message">{{ errors.minViewingDuration }}</span>
        </div>

        <!-- 最大浏览时长 -->
        <div class="form-group">
          <label for="maxViewingDuration">
            最大浏览时长(秒) <span class="required">*</span>
          </label>
          <input id="maxViewingDuration" v-model.number="formData.maxViewingDuration" type="number" min="1" max="300"
            step="1" class="form-input" :class="{ 'error': errors.maxViewingDuration }" />
          <span v-if="errors.maxViewingDuration" class="error-message">{{ errors.maxViewingDuration }}</span>
        </div>

        <!-- 广告成功率 -->
        <div class="form-group full-width">
          <label for="adsSuccessRate">
            广告成功率(%) <span class="required">*</span>
          </label>
          <div class="slider-wrapper">
            <input id="adsSuccessRate" v-model.number="formData.adsSuccessRate" type="range" min="0" max="100"
              class="form-slider" />
            <span class="slider-value">{{ formData.adsSuccessRate }}%</span>
          </div>
          <span v-if="errors.adsSuccessRate" class="error-message">{{ errors.adsSuccessRate }}</span>
        </div>
      </div>

      <!-- 操作按钮 -->
      <div class="form-actions">
        <button type="button" class="btn btn-secondary" @click="handleReset">重置</button>
        <button type="button" class="btn btn-success" @click="handleStart">启动脚本</button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive } from 'vue'
import type { ScriptConfig } from '@/types'
import { openSystemFile, startScript, getConfig, getScripts } from '@/ipc/system'
import { useRouter } from 'vue-router'


const platforms = reactive<string[]>([])

getScripts<string[]>().then(result => {
  platforms.push(...result.data)
})

const router = useRouter()
// 表单数据
const formData = reactive<ScriptConfig>({
  platform: '',
  headless: true, // 是否无头模式
  threadCount: 5,
  pageLoading: 180,
  proxyPath: '',
  videoPath: '',
  refererPath: '',
  minViewingDuration: 10,
  maxViewingDuration: 30,
  adsSuccessRate: 80
})


onMounted(() => {
  getConfig().then(result => {
    console.log('getConfig', result)
    Object.assign(formData, result.data)
  })
})


// 错误信息
const errors = reactive<Partial<Record<keyof ScriptConfig, string>>>({})

// 验证表单
const validateForm = (): boolean => {
  // 清空错误
  Object.keys(errors).forEach(key => {
    delete errors[key as keyof ScriptConfig]
  })

  let isValid = true

  // 验证平台
  if (!formData.platform || formData.platform.trim() === '') {
    errors.platform = '请选择平台'
    isValid = false
  }

  // 验证线程数
  if (!formData.threadCount || formData.threadCount < 1 || formData.threadCount > 50) {
    errors.threadCount = '1-50'
    isValid = false
  }

  // 验证页面加载时间
  if (!formData.pageLoading || formData.pageLoading < 1 || formData.pageLoading > 1000) {
    errors.pageLoading = '1-1000'
    isValid = false
  }

  // 验证代理路径
  if (!formData.proxyPath || formData.proxyPath.trim() === '') {
    errors.proxyPath = '请选择文件'
    isValid = false
  }

  // 验证视频路径
  if (!formData.videoPath || formData.videoPath.trim() === '') {
    errors.videoPath = '请选择文件'
    isValid = false
  }

  // 验证 referer 路径
  if (!formData.refererPath || formData.refererPath.trim() === '') {
    errors.refererPath = '请选择文件'
    isValid = false
  }

  // 验证最小浏览时长
  if (!formData.minViewingDuration || formData.minViewingDuration < 1 || formData.minViewingDuration > 300) {
    errors.minViewingDuration = '1-300'
    isValid = false
  }

  // 验证最大浏览时长
  if (!formData.maxViewingDuration || formData.maxViewingDuration < 1 || formData.maxViewingDuration > 300) {
    errors.maxViewingDuration = '1-300'
    isValid = false
  } else if (formData.maxViewingDuration <= formData.minViewingDuration) {
    errors.maxViewingDuration = '必须大于最小值'
    isValid = false
  }

  // 验证广告成功率
  if (formData.adsSuccessRate === undefined || formData.adsSuccessRate === null || formData.adsSuccessRate < 0 || formData.adsSuccessRate > 100) {
    errors.adsSuccessRate = '0-100'
    isValid = false
  }

  return isValid
}

// 选择代理文件
const selectProxyFile = async () => {
  try {
    const result = await openSystemFile()
    if (result.data) {
      formData.proxyPath = result.data
      delete errors.proxyPath
    }
  } catch (error) {
    console.error('选择文件失败:', error)
  }
}

// 选择视频文件
const selectVideoFile = async () => {
  try {
    const result = await openSystemFile()
    if (result.data) {
      formData.videoPath = result.data
      delete errors.videoPath
    }
  } catch (error) {
    console.error('选择文件失败:', error)
  }
}

// 选择Referer文件
const selectRefererFile = async () => {
  try {
    const result = await openSystemFile()
    if (result.data) {
      formData.refererPath = result.data
      delete errors.refererPath
    }
  } catch (error) {
    console.error('选择文件失败:', error)
  }
}

// 提交表单
const handleSubmit = () => {
  if (validateForm()) {
    console.log('配置已保存:', formData)
    // 这里可以添加保存配置到本地存储的逻辑
  }
}

// 重置表单
const handleReset = () => {
  formData.platform = ''
  formData.headless = true
  formData.threadCount = 5
  formData.pageLoading = 180
  formData.proxyPath = ''
  formData.videoPath = ''
  formData.minViewingDuration = 10
  formData.maxViewingDuration = 30
  formData.adsSuccessRate = 80

  // 清空错误
  Object.keys(errors).forEach(key => {
    delete errors[key as keyof ScriptConfig]
  })
}

// 启动脚本
const handleStart = async () => {
  if (validateForm()) {
    try {
      console.log('配置已保存:', formData)
      await startScript(formData)
      console.log('脚本启动成功')

      router.push('/logger')
    } catch (error) {
      console.error('脚本启动失败:', error)
    }
  }
}
</script>

<style scoped>
.script-container {
  width: 100%;
  height: 100%;
  padding: 20px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: linear-gradient(135deg, #f5f7fa 0%, #e8ecf1 100%);
}

.script-header {
  margin-bottom: 16px;
  flex-shrink: 0;
}

.script-header h2 {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.script-header h2::before {
  content: "";
  width: 4px;
  height: 20px;
  background: linear-gradient(180deg, #409eff 0%, #66b1ff 100%);
  border-radius: 2px;
}

.script-form {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: #fff;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  overflow: hidden;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  grid-template-rows: repeat(5, 1fr);
  gap: 12px 16px;
  flex: 1;
  min-height: 0;
}

.form-group {
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.form-group.full-width {
  grid-column: 1 / -1;
}

.form-group label {
  font-size: 13px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 6px;
  flex-shrink: 0;
}

.switch-group {
  align-items: flex-start;
}

.form-label {
  font-size: 13px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 6px;
  flex-shrink: 0;
}

.switch-container {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
}

.switch-wrapper {
  position: relative;
  display: inline-block;
  width: 44px;
  height: 22px;
  flex-shrink: 0;
}

.switch-input {
  opacity: 0;
  width: 0;
  height: 0;
}

.switch-slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: -5px;
  background-color: #dcdfe6;
  transition: 0.3s;
  border-radius: 22px;
}

.switch-slider:before {
  position: absolute;
  content: "";
  height: 18px;
  width: 18px;
  left: 2px;
  bottom: 2px;
  background-color: white;
  transition: 0.3s;
  border-radius: 50%;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.switch-input:checked + .switch-slider {
  background-color: #409eff;
}

.switch-input:checked + .switch-slider:before {
  transform: translateX(22px);
}

.switch-hint {
  font-size: 12px;
  color: #909399;
  flex: 1;
}

.required {
  color: #f56c6c;
  margin-left: 2px;
}

.form-input,
.form-select {
  width: 100%;
  padding: 9px 12px;
  font-size: 13px;
  border: 1px solid #dcdfe6;
  border-radius: 6px;
  transition: all 0.2s;
  outline: none;
  box-sizing: border-box;
  background-color: #fff;
}

.form-input:focus,
.form-select:focus {
  border-color: #409eff;
  box-shadow: 0 0 0 3px rgba(64, 158, 255, 0.1);
}

.form-input.error,
.form-select.error {
  border-color: #f56c6c;
}

.form-select {
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23606266' d='M6 8L1 3h10z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 12px center;
  padding-right: 32px;
}

.form-select:hover {
  border-color: #c0c4cc;
}

.form-input.readonly {
  background-color: #f5f7fa;
  cursor: not-allowed;
  padding-right: 70px;
}

.input-with-btn {
  position: relative;
  display: flex;
  align-items: center;
  flex: 1;
}

.input-with-btn .form-input {
  padding-right: 70px;
}

.btn-select {
  position: absolute;
  right: 4px;
  padding: 7px 14px;
  font-size: 12px;
  color: #606266;
  background-color: #f5f7fa;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
  font-weight: 500;
}

.btn-select:hover {
  color: #409eff;
  background-color: #ecf5ff;
  border-color: #409eff;
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(64, 158, 255, 0.15);
}

.btn-select:active {
  transform: translateY(0);
}

.slider-wrapper {
  display: flex;
  align-items: center;
  gap: 14px;
  flex: 1;
  padding: 4px 0;
}

.form-slider {
  flex: 1;
  height: 6px;
  cursor: pointer;
  -webkit-appearance: none;
  appearance: none;
  background: linear-gradient(to right, #409eff 0%, #409eff var(--value, 80%), #dcdfe6 var(--value, 80%), #dcdfe6 100%);
  border-radius: 3px;
}

.form-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #409eff;
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(64, 158, 255, 0.4);
  transition: all 0.2s;
}

.form-slider::-webkit-slider-thumb:hover {
  transform: scale(1.1);
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.5);
}

.form-slider::-moz-range-thumb {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #409eff;
  cursor: pointer;
  border: none;
  box-shadow: 0 2px 6px rgba(64, 158, 255, 0.4);
}

.slider-value {
  min-width: 50px;
  text-align: right;
  font-size: 14px;
  color: #409eff;
  font-weight: 600;
  padding: 4px 8px;
  background: #ecf5ff;
  border-radius: 4px;
}

.error-message {
  font-size: 11px;
  color: #f56c6c;
  margin-top: 4px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 4px;
}

.error-message::before {
  content: "!";
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 14px;
  height: 14px;
  background: #f56c6c;
  color: #fff;
  border-radius: 50%;
  font-size: 10px;
  font-weight: bold;
}

.form-actions {
  display: flex;
  gap: 12px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
  flex-shrink: 0;
}

.btn {
  flex: 1;
  padding: 11px 20px;
  font-size: 14px;
  font-weight: 500;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.btn-primary {
  color: #fff;
  background-color: #409eff;
}

.btn-primary:hover {
  background-color: #66b1ff;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.3);
}

.btn-primary:active {
  transform: translateY(0);
}

.btn-secondary {
  color: #606266;
  background-color: #fff;
  border: 1px solid #dcdfe6;
}

.btn-secondary:hover {
  color: #409eff;
  border-color: #409eff;
  background-color: #ecf5ff;
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.15);
}

.btn-secondary:active {
  transform: translateY(0);
}

.btn-success {
  color: #fff;
  background-color: #67c23a;
}

.btn-success:hover {
  background-color: #85ce61;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(103, 194, 58, 0.3);
}

.btn-success:active {
  transform: translateY(0);
}
</style>

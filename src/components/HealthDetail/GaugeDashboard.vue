<template>
  <div class="vision-dashboard">
    <div v-for="item in indicators" :key="item.key" class="gauge-container">
      <div class="gauge-title">{{ item.name }}</div>
      <div class="gauge-value-container">
        <div class="gauge-value">{{ item.value }}</div>
        <div class="gauge-status" :class="getStatusClass(item.name, item.value)">
          {{ getStatusText(item.name, item.value) }}
        </div>
      </div>
      <div class="progress-container">
        <div class="progress-bar">
          <div 
            class="progress-fill" 
            :class="getStatusClass(item.name, item.value)"
            :style="getProgressStyle(item.name, item.value)">
          </div>
          <div class="progress-marker" :style="getMarkerStyle(item.name, item.value)"></div>
        </div>
        <div class="progress-scale">
          <span>{{ getScaleMin(item.name) }}</span>
          <span>{{ getScaleMax(item.name) }}</span>
        </div>
      </div>
      <div class="gauge-range">{{ $t('views.ecg.normalRange') }}: {{ getRange(item.name) }}</div>
    </div>
  </div>
</template>

<script setup>
import { defineProps } from 'vue'
import i18n from '@/language'

const props = defineProps({
  indicators: {
    type: Array,
    required: true
  },
  ranges: {
    type: Object,
    required: true
  }
})

// 获取状态类名
function getStatusClass(name, value) {
  const ranges = props.ranges[name] || props.ranges.default
  if (value < ranges.normal[0]) {
    return 'status-low'
  } else if (value > ranges.normal[1]) {
    return 'status-high'
  } else {
    return 'status-normal'
  }
}

// 获取状态文本
function getStatusText(name, value) {
  const ranges = props.ranges[name] || props.ranges.default
  if (value < ranges.normal[0]) {
    return i18n.global.t('common.low')
  } else if (value > ranges.normal[1]) {
    return i18n.global.t('common.high')
  } else {
    return i18n.global.t('common.normal')
  }
}

// 获取进度条样式
function getProgressStyle(name, value) {
  const min = getScaleMin(name)
  const max = getScaleMax(name)
  const percent = ((value - min) / (max - min)) * 100
  return {
    width: `${Math.min(Math.max(percent, 0), 100)}%`
  }
}

// 获取标记点样式
function getMarkerStyle(name, value) {
  const min = getScaleMin(name)
  const max = getScaleMax(name)
  const percent = ((value - min) / (max - min)) * 100
  return {
    left: `${Math.min(Math.max(percent, 0), 100)}%`
  }
}

// 获取刻度最小值
function getScaleMin(name) {
  const ranges = props.ranges[name] || props.ranges.default
  const normalMin = ranges.normal[0]
  const minValue = Math.round((normalMin - (normalMin * 0.5)) * 10) / 10
  return minValue < 0 ? minValue : 0
}

// 获取刻度最大值
function getScaleMax(name) {
  const ranges = props.ranges[name] || props.ranges.default
  const normalMax = ranges.normal[1]
  const maxValue = Math.round((normalMax + (normalMax * 0.5)) * 10) / 10
  return maxValue
}

// 获取正常范围文本
function getRange(name) {
  const ranges = props.ranges[name] || props.ranges.default
  return `${ranges.normal[0]} - ${ranges.normal[1]}`
}
</script>

<style scoped>
.vision-dashboard {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-start;
  gap: 25px;
  padding: 10px;
}

.gauge-container {
  width: 240px;
  padding: 20px;
  border-radius: 12px;
  background-color: #ffffff;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  transition: all 0.4s ease;
  border: 1px solid #f0f0f0;
}

.gauge-container:hover {
  transform: translateY(-8px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
  border-color: #e0e0e0;
}

.gauge-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 15px;
  text-align: center;
  position: relative;
  padding-bottom: 8px;
}

.gauge-title:after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 40px;
  height: 3px;
  background: linear-gradient(90deg, #409EFF, #67C23A);
  border-radius: 3px;
}

.gauge-value-container {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 20px;
}

.gauge-value {
  font-size: 32px;
  font-weight: bold;
  margin-right: 12px;
  background: linear-gradient(45deg, #409EFF, #67C23A);
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.gauge-status {
  font-size: 14px;
  padding: 4px 12px;
  border-radius: 20px;
  color: white;
  font-weight: 500;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.status-normal {
  background: linear-gradient(#67C23A, #85CE61);
}

.status-low {
  background: linear-gradient(#E6A23C, #F7B84F);
}

.status-high {
  background: linear-gradient(#F56C6C, #F78989);
}

.progress-container {
  margin-bottom: 15px;
}

.progress-bar {
  height: 12px;
  background-color: #F2F6FC;
  border-radius: 6px;
  position: relative;
  overflow: hidden;
  margin-bottom: 8px;
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.05);
}

.progress-fill {
  height: 100%;
  border-radius: 6px;
  transition: width 0.8s cubic-bezier(0.22, 1, 0.36, 1);
  background-size: 20px 20px;
  /* background-image: linear-gradient(
    45deg,
    rgba(255, 255, 255, 0.15) 25%,
    transparent 25%,
    transparent 50%,
    rgba(255, 255, 255, 0.15) 50%,
    rgba(255, 255, 255, 0.15) 75%,
    transparent 75%,
    transparent
  ); */
  /* animation: progress-animation 1s linear infinite; */
}

@keyframes progress-animation {
  0% {
    background-position: 0 0;
  }
  100% {
    background-position: 20px 0;
  }
}

.progress-marker {
  position: absolute;
  top: -6px;
  width: 6px;
  height: 24px;
  background-color: #303133;
  transform: translateX(-50%);
  border-radius: 3px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.2);
  z-index: 2;
}

.progress-scale {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  color: #606266;
  font-weight: 500;
}

.gauge-range {
  font-size: 13px;
  color: #606266;
  text-align: center;
  margin-top: 8px;
  padding: 5px;
  background-color: #F8F9FB;
  border-radius: 4px;
  font-weight: 500;
}

.progress-fill.status-normal {
  background-color: #67C23A;
}

.progress-fill.status-low {
  background-color: #E6A23C;
}

.progress-fill.status-high {
  background-color: #F56C6C;
}
</style>
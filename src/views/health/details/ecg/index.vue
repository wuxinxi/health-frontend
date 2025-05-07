<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <!-- 使用仪表盘样式展示心电图指标 -->
    <el-card class="box-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <span class="card-title">心电图指标</span>
        </div>
      </template>
      <div class="ecg-dashboard">
        <div v-for="(indicator, index) in ecgIndicators" :key="index" class="gauge-container">
          <div class="gauge-title">{{ indicator.name }}</div>
          <div class="gauge-wrapper">
            <div class="gauge">
              <div class="gauge-value">{{ indicator.value }}</div>
              <div class="gauge-unit">{{ indicator.unit }}</div>
            </div>
            <div class="gauge-status" :class="getStatusClass(indicator)">{{ getStatusText(indicator) }}</div>
          </div>
          <div class="gauge-range">正常范围: {{ getRange(indicator.name) }}</div>
        </div>
      </div>
    </el-card>
    
    <ReferenceRangeCard
      :reference-data="referenceData"
      :measurement-advice="measurementAdvice" />
    
    <TrendCard :chart-data="chartData" default-type="bar"/>
    
    <AiSuggestionCard
      :evaluation="aiEvaluation"
      :suggestions="suggestions" />
  </BaseLayout>
</template>

<script setup name="MedicalEcgDetail">
import { onMounted, ref, reactive } from 'vue'
import BaseLayout from '@/components/HealthDetail/BaseLayout.vue'
import IndicatorCard from '@/components/HealthDetail/IndicatorCard.vue'
import ReferenceRangeCard from '@/components/HealthDetail/ReferenceRangeCard.vue'
import TrendCard from '@/components/HealthDetail/TrendCard.vue'
import AiSuggestionCard from '@/components/HealthDetail/AiSuggestionCard.vue'

import { getArchiveById } from "@/api/health/archive";
import { getInfoByCheckupId, getListByLatest } from "@/api/health/ecg";

import { useRoute } from 'vue-router'
const route = useRoute()

const userInfo = ref({
  avatar: 'https://placeholder.co/100',
  name: '',
  gender: -1,
  birthday: null,
  selfPhone: '',
  address: ''
})

const checkTime = ref('')

// 心电图指标
const ecgIndicators = ref([
  { name: '心率(HR)', value: 0, key: 'hr', unit: '次/分' },
  { name: 'PR间期', value: 0, key: 'pr', unit: 'ms' },
  { name: 'QRS间期', value: 0, key: 'qrs', unit: 'ms' },
  { name: 'QT间期', value: 0, key: 'qt', unit: 'ms' },
  { name: 'QTc', value: 0, key: 'qtc', unit: 'ms' },
  { name: 'P波持续时间', value: 0, key: 'pd', unit: 'ms' }
])

onMounted(() => {
  const stateMeta = route.query
  const checkupId = route.params.id
  const archiveId = atob(stateMeta.ARCHIVE)
  getArchiveInfo(archiveId)
  getEcgInfo(checkupId)
  const query = {archiveId: archiveId}
  getEcgListByLatest(query)
})

function getArchiveInfo(archiveId) {
  getArchiveById(archiveId).then((response) => {
    userInfo.value = response.data
  })
}

function getEcgInfo(checkupId) {
  getInfoByCheckupId(checkupId).then((response) => {
    const ecgInfo = response.data
    checkTime.value = ecgInfo.measuredAt
    aiEvaluation.value = ecgInfo.ai_suggestion
    
    // 更新心电图指标，过滤掉空值
    ecgIndicators.value = ecgIndicators.value.filter(indicator => {
      // 只保留有值的指标
      return ecgInfo[indicator.key] !== null && ecgInfo[indicator.key] !== undefined;
    }).map(indicator => {
      return {
        ...indicator,
        value: ecgInfo[indicator.key]
      };
    })
  })
}

function getEcgListByLatest(query) {
  getListByLatest(query).then((response) => {
    const ecgList = response.rows
    chartData.labels = ecgList.map(item => item.measuredAt)
    
    // 定义需要显示的指标及其对应的数据键名
    const indicators = [
      { index: 0, key: 'hr', label: '心率(HR)' },
      { index: 1, key: 'pr', label: 'PR间期' },
      { index: 2, key: 'qrs', label: 'QRS间期' },
      { index: 3, key: 'qtc', label: 'QTc' }
    ]
    
    // 更新主要指标的历史数据，过滤掉空值
    indicators.forEach(indicator => {
      // 检查第一条记录是否有该指标的数据
      if (ecgList.length > 0 && ecgList[0][indicator.key] !== null && ecgList[0][indicator.key] !== undefined) {
        // 该指标有数据，更新数据集
        chartData.datasets[indicator.index].data = ecgList.map(item => item[indicator.key])
        // 确保该数据集可见
        chartData.datasets[indicator.index].hidden = false
      } else {
        // 该指标没有数据，隐藏该数据集
        chartData.datasets[indicator.index].data = []
        chartData.datasets[indicator.index].hidden = true
      }
    })
  })
}

const referenceData = ref([
  {
    index: '心率(HR)',
    low: '< 60',
    normal: '60-100',
    high: '> 100',
    description: '每分钟心跳次数，反映心脏的基本功能状态'
  },
  {
    index: 'PR间期',
    low: '< 120',
    normal: '120-200',
    high: '> 200',
    description: '从P波开始到QRS波群开始的时间间隔，反映心房到心室的传导时间'
  },
  {
    index: 'QRS间期',
    low: '< 70',
    normal: '70-110',
    high: '> 110',
    description: 'QRS波群的持续时间，反映心室内传导时间'
  },
  {
    index: 'QT间期',
    low: '< 350',
    normal: '350-440',
    high: '> 440',
    description: '从QRS波群开始到T波结束的时间间隔，反映心室的去极化和复极化时间'
  },
  {
    index: 'QTc',
    low: '< 350',
    normal: '350-450',
    high: '> 450',
    description: '经心率校正后的QT间期，更准确地反映心室复极化时间'
  },
  {
    index: 'P波持续时间',
    low: '< 80',
    normal: '80-110',
    high: '> 110',
    description: 'P波的持续时间，反映心房的去极化时间'
  }
])

const measurementAdvice = ref('心电图检查前应保持安静，避免剧烈运动和情绪激动。检查时需要平躺，放松肌肉，保持正常呼吸。检查前24小时内避免饮酒和咖啡因摄入。')

const aiEvaluation = ref('')
const suggestions = ref([
  '保持规律的生活作息，避免熬夜和过度疲劳',
  '适度运动，增强心肺功能，但避免过度运动',
  '均衡饮食，控制盐分和脂肪摄入',
  '避免吸烟和过量饮酒',
  '定期进行心电图检查，特别是有心脏病家族史的人群'
])

const chartData = reactive({
  labels: [],
  datasets: [
    {
      label: '心率(HR)',
      data: [],
      borderColor: '#FF6384'
    },
    {
      label: 'PR间期',
      data: [],
      borderColor: '#36A2EB'
    },
    {
      label: 'QRS间期',
      data: [],
      borderColor: '#4BC0C0'
    },
    {
      label: 'QTc',
      data: [],
      borderColor: '#FF9F40'
    }
  ]
})

const indicatorRanges = {
  '心率(HR)': {
    normal: [60, 100]
  },
  'PR间期': {
    normal: [120, 200]
  },
  'QRS间期': {
    normal: [70, 110]
  },
  'QT间期': {
    normal: [350, 440]
  },
  'QTc': {
    normal: [350, 450]
  },
  'P波持续时间': {
    normal: [80, 110]
  }
}

// 获取指标状态的CSS类名
function getStatusClass(indicator) {
  const range = indicatorRanges[indicator.name]?.normal || [0, 0]
  if (!range || range.length !== 2) return 'status-unknown'
  
  const value = indicator.value
  if (value < range[0]) return 'status-low'
  if (value > range[1]) return 'status-high'
  return 'status-normal'
}

// 获取指标状态的文本描述
function getStatusText(indicator) {
  const range = indicatorRanges[indicator.name]?.normal || [0, 0]
  if (!range || range.length !== 2) return '未知'
  
  const value = indicator.value
  if (value < range[0]) return '偏低'
  if (value > range[1]) return '偏高'
  return '正常'
}

// 获取指标的正常范围文本
function getRange(indicatorName) {
  const range = indicatorRanges[indicatorName]?.normal || [0, 0]
  if (!range || range.length !== 2) return '未知'
  
  return `${range[0]}-${range[1]}`
}
</script>

<style scoped>
.text-center {
  text-align: center;
}
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.card-title {
  font-size: 16px;
  font-weight: bold;
  color: #303133;
}
.el-card {
  margin-bottom: 15px;
}
.indicator-name {
  font-size: 14px;
  color: #606266;
}

/* 心电图仪表盘样式 */
.ecg-dashboard {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-around;
  gap: 20px;
  padding: 10px;
}

.gauge-container {
  width: 180px;
  background-color: #f9f9f9;
  border-radius: 8px;
  padding: 15px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05);
  transition: transform 0.3s ease;
}

.gauge-container:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.gauge-title {
  font-size: 14px;
  font-weight: bold;
  color: #606266;
  text-align: center;
  margin-bottom: 10px;
}

.gauge-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 10px;
}

.gauge {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100px;
  height: 100px;
  border-radius: 50%;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e7eb 100%);
  box-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.1);
  margin-bottom: 10px;
}

.gauge-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
}

.gauge-unit {
  font-size: 12px;
  color: #909399;
  margin-top: 5px;
}

.gauge-status {
  font-size: 14px;
  font-weight: bold;
  padding: 4px 12px;
  border-radius: 12px;
}

.status-normal {
  background-color: #67c23a;
  color: white;
}

.status-low {
  background-color: #e6a23c;
  color: white;
}

.status-high {
  background-color: #f56c6c;
  color: white;
}

.status-unknown {
  background-color: #909399;
  color: white;
}

.gauge-range {
  font-size: 12px;
  color: #909399;
  text-align: center;
}
</style>
<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <!-- 使用仪表盘样式展示心电图指标 -->
    <el-card class="box-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <span class="header-title">{{ $t('views.ecg.title') }}</span>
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
          <div class="gauge-range">{{ $t('views.ecg.normalRange') }}: {{ getRange(indicator.key) }}</div>
        </div>
      </div>
    </el-card>

    <ReferenceRangeCard :reference-data="ecgReferenceData" :measurement-advice="measurementAdvice" />

    <TrendCard :chart-data="chartData" default-type="bar" />

    <AiSuggestionCard :evaluation="aiEvaluation" :suggestions="suggestions" />
  </BaseLayout>
</template>

<script setup name="MedicalEcgDetail">
import { onMounted, ref, reactive, computed } from 'vue'
import { CHECK_TYPE } from '@/constants/check_type_constants'
import { useHealthContext } from '@/composables/useHealthContext'
import AiSuggestionCard from '@/components/HealthDetail/AiSuggestionCard.vue'
import BaseLayout from '@/components/HealthDetail/BaseLayout.vue'
import ReferenceRangeCard from '@/components/HealthDetail/ReferenceRangeCard.vue'
import TrendCard from '@/components/HealthDetail/TrendCard.vue'
import { ecgIndicatorRanges, ecgReferenceData } from '@/config/indicatorRanges'

import { getArchiveById } from "@/api/health/archive"
import { getInfoByCheckupId, getListByLatest } from "@/api/health/ecg"

import i18n from '@/language'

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
  { name: i18n.global.t('views.ecg.indicators.hr'), value: 0, key: 'hr', unit: i18n.global.t('views.ecg.units.bpm') },
  { name: i18n.global.t('views.ecg.indicators.pr'), value: 0, key: 'pr', unit: i18n.global.t('views.ecg.units.ms') },
  { name: i18n.global.t('views.ecg.indicators.qrs'), value: 0, key: 'qrs', unit: i18n.global.t('views.ecg.units.ms') },
  { name: i18n.global.t('views.ecg.indicators.qt'), value: 0, key: 'qt', unit: i18n.global.t('views.ecg.units.ms') },
  { name: i18n.global.t('views.ecg.indicators.qtc'), value: 0, key: 'qtc', unit: i18n.global.t('views.ecg.units.ms') },
  { name: i18n.global.t('views.ecg.indicators.pd'), value: 0, key: 'pd', unit: i18n.global.t('views.ecg.units.ms') }
])
 
 // 注册 AI 上下文
 useHealthContext(computed(() => {
   if (!userInfo.value.id || ecgIndicators.value[0].value === 0) return null
   return {
     type: CHECK_TYPE.ECG,
     typeName: i18n.global.t('views.ecg.title'),
     residentId: userInfo.value.id,
     residentName: userInfo.value.name,
     checkTime: checkTime.value,
     data: ecgIndicators.value.map(item => ({ name: item.name, value: item.value, unit: item.unit }))
   }
 }))

onMounted(() => {
  const stateMeta = route.query
  const checkupId = route.params.id
  const archiveId = atob(stateMeta.ARCHIVE)
  getArchiveInfo(archiveId)
  getEcgInfo(checkupId)
  const query = { archiveId: archiveId }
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
    aiEvaluation.value = ecgInfo.aiSuggestion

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
      { index: 0, key: 'hr', label: i18n.global.t('views.ecg.indicators.hr') },
      // { index: 1, key: 'pr', label: i18n.global.t('views.ecg.indicators.pr') },
      // { index: 2, key: 'qrs', label: i18n.global.t('views.ecg.indicators.qrs') },
      // { index: 3, key: 'qtc', label: i18n.global.t('views.ecg.indicators.qtc') }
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

const measurementAdvice = ref(i18n.global.t('views.ecg.measurementAdvice'))

const aiEvaluation = ref('')
const suggestions = ref([
  i18n.global.t('views.ecg.suggestions.exercise'),
  i18n.global.t('views.ecg.suggestions.diet'),
  i18n.global.t('views.ecg.suggestions.lifestyle'),
  i18n.global.t('views.ecg.suggestions.checkup'),
])

const chartData = reactive({
  labels: [],
  datasets: [
    {
      label: i18n.global.t('views.ecg.indicators.hr'),
      data: [],
      borderColor: '#FF6384'
    }
    // ,
    // {
    //   label: i18n.global.t('views.ecg.indicators.pr'),
    //   data: [],
    //   borderColor: '#36A2EB'
    // },
    // {
    //   label: i18n.global.t('views.ecg.indicators.qrs'),
    //   data: [],
    //   borderColor: '#4BC0C0'
    // },
    // {
    //   label: i18n.global.t('views.ecg.indicators.qtc'),
    //   data: [],
    //   borderColor: '#FF9F40'
    // }
  ]
})

// 获取指标状态的CSS类名
function getStatusClass(indicator) {
  const range = ecgIndicatorRanges[indicator.key]?.normal || [0, 0]
  if (!range || range.length !== 2) return 'status-unknown'

  const value = indicator.value
  if (value < range[0]) return 'status-low'
  if (value > range[1]) return 'status-high'
  return 'status-normal'
}

// 获取指标状态的文本描述
function getStatusText(indicator) {
  const range = ecgIndicatorRanges[indicator.key]?.normal || [0, 0]
  if (!range || range.length !== 2) return i18n.global.t('common.unknown')

  const value = indicator.value
  if (value < range[0]) return i18n.global.t('common.low')
  if (value > range[1]) return i18n.global.t('common.high')
  return i18n.global.t('common.normal')
}

// 获取指标的正常范围文本
function getRange(indicatorKey) {
  const range = ecgIndicatorRanges[indicatorKey]?.normal || [0, 0]
  if (!range || range.length !== 2) return i18n.global.t('common.unknown')

  return `${range[0]}-${range[1]}`
}
</script>

<style scoped lang="scss">
.box-card {
  margin-bottom: 20px;
  border: 1px solid #f1f5f9;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.03);
    :deep(.el-card__header) {
      padding: 16px 20px;
      border-bottom: 1px solid #f1f5f9;
    
      .header-title {
        font-size: 16px; 
        font-weight: 700;
        color: #1e293b;
        display: flex;
        align-items: center;

        &::before {
          content: '';
          width: 3px;
          height: 16px;
          background: #2b7de9;
          border-radius: 2px;
          margin-right: 10px;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
    }
  }
}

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
  justify-content: flex-start;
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
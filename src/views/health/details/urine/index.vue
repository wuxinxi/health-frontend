<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <!-- 使用仪表盘样式展示尿常规指标 -->
    <el-card class="box-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <span class="card-title">{{ $t('views.urine.title') }}</span>
        </div>
      </template>
      
      <!-- 分类展示尿常规指标 -->
      <div class="category-container">
        <!-- 常规指标 -->
        <div class="category-section">
          <div class="category-title">{{ $t('views.urine.regularIndicators') }}</div>
          <GaugeDashboard 
            :indicators="regularIndicators" 
            :ranges="indicatorRanges" 
          />          
        </div>
        
        <!-- 阴阳性指标 -->
        <div class="category-section">
          <div class="category-title">{{ $t('views.urine.booleanIndicators') }}</div>
          <div class="indicators-grid">
            <div v-for="indicator in getIndicatorsByCategory('boolean')" :key="indicator.key" class="indicator-card">
              <div class="indicator-header">
                <span class="indicator-name">{{ indicator.name }}</span>
                <span class="indicator-value-container">
                  <span class="indicator-value">{{ getNegativeOrPositiveTranslation(indicator.value) }}</span>
                </span>
              </div>
              
              <div class="boolean-indicator">
                <div class="boolean-option" :class="{ 'active': getNegativeOrPositiveTranslation(indicator.value) === $t('views.urine.negative') }">
                  {{ $t('views.urine.negative') }}
                </div>
                <div class="boolean-option" :class="{ 'active': getNegativeOrPositiveTranslation(indicator.value) === $t('views.urine.positive') }">
                  {{ $t('views.urine.positive') }}
                </div>
              </div>
              
              <div class="indicator-status" :class="getBooleanStatusClass(getNegativeOrPositiveTranslation(indicator.value))">
                {{ getBooleanStatusText(getNegativeOrPositiveTranslation(indicator.value)) }}
              </div>
            </div>
          </div>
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

<script setup name="MedicalUrineDetail">
import { onMounted, ref, reactive } from 'vue'
import BaseLayout from '@/components/HealthDetail/BaseLayout.vue'
import ReferenceRangeCard from '@/components/HealthDetail/ReferenceRangeCard.vue'
import TrendCard from '@/components/HealthDetail/TrendCard.vue'
import AiSuggestionCard from '@/components/HealthDetail/AiSuggestionCard.vue'
import GaugeDashboard from '@/components/HealthDetail/GaugeDashboard.vue'

import { getArchiveById } from "@/api/health/archive";
import { getInfoByCheckupId, getListByLatest } from "@/api/health/urine";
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

// 尿常规指标
const urineIndicators = ref([
  { name: i18n.global.t('views.urine.bilirubin'), value: 0, key: 'bil', unit: 'mg/dL' },
  { name: i18n.global.t('views.urine.occultBlood'), value: 0, key: 'glu', unit: '' },
  { name: i18n.global.t('views.urine.glucose'), value: 0, key: 'ket', unit: 'mg/dL' },
  { name: i18n.global.t('views.urine.leukocytes'), value: 0, key: 'leu', unit: '/HPF' },
  { name: i18n.global.t('views.urine.nitrite'), value: 0, key: 'nit', unit: '' },
  { name: i18n.global.t('views.urine.ph'), value: 0, key: 'ph', unit: '' },
  { name: i18n.global.t('views.urine.protein'), value: 0, key: 'pro', unit: 'mg/dL' },
  { name: i18n.global.t('views.urine.specificGravity'), value: 0, key: 'sg', unit: '' },
  { name: i18n.global.t('views.urine.urobilinogen'), value: 0, key: 'uro', unit: 'mg/dL' },
  { name: i18n.global.t('views.urine.vitaminC'), value: 0, key: 'vc', unit: 'mg/dL' }
])

// 常规指标（用于仪表盘展示）
const regularIndicators = ref([])

// 阴阳性指标（用于仪表盘展示）
const booleanIndicators = ref([])

// 指标范围配置
const indicatorRanges = {
  [i18n.global.t('views.urine.bilirubin')]: { normal: [0, 0.2] },
  [i18n.global.t('views.urine.occultBlood')]: { normal: i18n.global.t('views.urine.nitrite'), isBoolean: true },
  [i18n.global.t('views.urine.glucose')]: { normal: [0, 15] },
  [i18n.global.t('views.urine.leukocytes')]: { normal: [0, 5] },
  [i18n.global.t('views.urine.nitrite')]: { normal: i18n.global.t('views.urine.nitrite'), isBoolean: true },
  [i18n.global.t('views.urine.ph')]: { normal: [4.6, 8] },
  [i18n.global.t('views.urine.protein')]: { normal: [0, 20] },
  [i18n.global.t('views.urine.specificGravity')]: { normal: [1.003, 1.030] },
  [i18n.global.t('views.urine.urobilinogen')]: { normal: [0.1, 1.0] },
  [i18n.global.t('views.urine.vitaminC')]: { normal: [0, 20] },
  default: { normal: [0, 100] }
}

const referenceData = ref([
  {
    index: i18n.global.t('views.urine.bilirubin'),
    low: '< 0',
    normal: '0-0.2',
    high: '> 0.2',
    description: i18n.global.t('views.urine.bilirubinDescription')
  },
  {
    index: i18n.global.t('views.urine.occultBlood'),
    low: '-',
    normal: i18n.global.t('views.urine.negative'),
    high: i18n.global.t('views.urine.positive'),
    description: i18n.global.t('views.urine.occultBloodDescription')
  },
  {
    index: i18n.global.t('views.urine.glucose'),
    low: '< 0',
    normal: '0-15',
    high: '> 15',
    description: i18n.global.t('views.urine.glucoseDescription')
  },
  {
    index: i18n.global.t('views.urine.leukocytes'),
    low: '< 0',
    normal: '0-5',
    high: '> 5',
    description: i18n.global.t('views.urine.leukocytesDescription')
  },
  {
    index: i18n.global.t('views.urine.nitrite'),
    low: '-',
    normal: i18n.global.t('views.urine.negative'),
    high: i18n.global.t('views.urine.positive'),
    description: i18n.global.t('views.urine.nitriteDescription')
  },
  {
    index: i18n.global.t('views.urine.ph'),
    low: '< 4.6',
    normal: '4.6-8.0',
    high: '> 8.0',
    description: i18n.global.t('views.urine.phDescription')
  },
  {
    index: i18n.global.t('views.urine.protein'),
    low: '< 0',
    normal: '0-20',
    high: '> 20',
    description: i18n.global.t('views.urine.proteinDescription')
  },
  {
    index: i18n.global.t('views.urine.specificGravity'),
    low: '< 1.003',
    normal: '1.003-1.030',
    high: '> 1.030',
    description: i18n.global.t('views.urine.specificGravityDescription')
  },
  {
    index: i18n.global.t('views.urine.urobilinogen'),
    low: '< 0.1',
    normal: '0.1-1.0',
    high: '> 1.0',
    description: i18n.global.t('views.urine.urobilinogenDescription')
  },
  {
    index: i18n.global.t('views.urine.vitaminC'),
    low: '< 0',
    normal: '0-20',
    high: '> 20',
    description: i18n.global.t('views.urine.vitaminCDescription')
  }
])

const measurementAdvice = ref(i18n.global.t('views.urine.measurementAdvice'))

const aiEvaluation = ref('')
const suggestions = ref([
  i18n.global.t('views.urine.suggestion1'),
  i18n.global.t('views.urine.suggestion2'),
  i18n.global.t('views.urine.suggestion3'),
  i18n.global.t('views.urine.suggestion4')
])

// 预定义鲜明的颜色数组，确保颜色之间有明显区分
const chartColors = [
  '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', 
  '#FF9F40', '#8AC249', '#EA5F89', '#00BFFF', '#FFA07A'
]

const chartData = reactive({
  labels: [],
  datasets: urineIndicators.value
  .filter(indicator => indicator.key !== 'glu' && indicator.key !== 'nit') // 过滤掉阴阳性指标
  .map((indicator, index) => ({
    label: indicator.name,
    data: [],
    borderColor: chartColors[index % chartColors.length] // 使用预定义颜色数组循环取值
  }))
})

onMounted(() => {
  const stateMeta = route.query
  const checkupId = route.params.id
  const archiveId = atob(stateMeta.ARCHIVE)
  getArchiveInfo(archiveId)
  getUrineInfo(checkupId)
  const query = {archiveId: archiveId}
  getUrineListByLatest(query)
})

function getArchiveInfo(archiveId) {
  getArchiveById(archiveId).then((response) => {
    userInfo.value = response.data
  })
}

function getUrineInfo(checkupId) {
  getInfoByCheckupId(checkupId).then((response) => {
    const urineInfo = response.data
    checkTime.value = urineInfo.measuredAt
    aiEvaluation.value = urineInfo.aiSuggestion
    
    // 更新尿常规指标，过滤掉空值
    urineIndicators.value = urineIndicators.value.filter(indicator => {
      // 只保留有值的指标
      return urineInfo[indicator.key] !== null && urineInfo[indicator.key] !== undefined;
    }).map(indicator => {
      return {
        ...indicator,
        value: urineInfo[indicator.key]
      };
    })
    
    // 处理常规指标数据，用于仪表盘展示
    processRegularIndicators()
  })
}

// 处理常规指标数据，用于仪表盘展示
function processRegularIndicators() {
  // 过滤出常规指标（非阴阳性指标）
  regularIndicators.value = urineIndicators.value
    .filter(indicator => indicator.key !== 'glu' && indicator.key !== 'nit')
    .map(indicator => ({
      name: indicator.name,
      value: indicator.value,
      unit: indicator.unit,
      key: indicator.key
    }));
    
  // 过滤出阴阳性指标
  booleanIndicators.value = urineIndicators.value
    .filter(indicator => indicator.key === 'glu' || indicator.key === 'nit')
    .map(indicator => ({
      name: indicator.name,
      // 将阴性/阳性转换为数值，以便仪表盘组件处理
      value: indicator.value === i18n.global.t('views.urine.negative') ? 0 : 1,
      unit: '',
      key: indicator.key,
      originalValue: indicator.value // 保存原始值
    }));
}

function getUrineListByLatest(query) {
  getListByLatest(query).then((response) => {
    const urineList = response.rows
    chartData.labels = urineList.map(item => item.measuredAt)
    
    // 定义需要显示的指标及其对应的数据键名
    const indicators = urineIndicators.value
    .filter(indicator => indicator.key !== 'glu' && indicator.key !== 'nit') // 过滤掉阴阳性指标
    .map((indicator, index) => {
      return { index, key: indicator.key, label: indicator.name }
    })
    
    // 更新指标的历史数据，过滤掉空值
    indicators.forEach(indicator => {
      // 检查第一条记录是否有该指标的数据
      if (urineList.length > 0 && urineList[0][indicator.key] !== null && urineList[0][indicator.key] !== undefined) {
        // 该指标有数据，更新数据集
        chartData.datasets[indicator.index].data = urineList.map(item => item[indicator.key])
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

function getBooleanStatusClass(value) {
  if (value === i18n.global.t('views.urine.positive')) {
    return 'status-high'
  }
  if (value === i18n.global.t('views.urine.negative')) {
    return'status-normal'
  }
  return'status-unknown'
}

function getBooleanStatusText(value) {
  if (value === i18n.global.t('views.urine.positive')) {
    return i18n.global.t('common.abnormal')
  }
  if (value === i18n.global.t('views.urine.negative')) {
    return i18n.global.t('common.normal')
  }
  return i18n.global.t('common.unknown')
}

// 获取指标状态的文本描述
function getStatusText(indicator) {
  const range = indicatorRanges[indicator.name]?.normal || [0, 0]
  
  // 处理特殊情况：阴性/阳性指标
  if (typeof range === 'string') {
    return indicator.value === range ? '正常' : '异常'
  }
  
  if (!range || range.length !== 2) return '未知'
  
  const value = indicator.value
  if (value < range[0]) return '偏低'
  if (value > range[1]) return '偏高'
  return '正常'
}

// 获取指标的正常范围文本
function getRange(indicatorName) {
  const range = indicatorRanges[indicatorName]?.normal || [0, 0]
  
  // 处理特殊情况：阴性/阳性指标
  if (typeof range === 'string') {
    return range
  }
  
  if (!range || range.length !== 2) return '未知'
  
  return `${range[0]}-${range[1]}`
}
// 根据类别获取指标
function getIndicatorsByCategory(category) {
  if (category === 'boolean') {
    // 阴阳性指标
    return urineIndicators.value.filter(indicator => 
      indicator.name === i18n.global.t('views.urine.occultBlood') || indicator.name === i18n.global.t('views.urine.nitrite')
    );
  } else if (category === 'regular') {
    // 常规指标
    return urineIndicators.value.filter(indicator => 
      indicator.name !== i18n.global.t('views.urine.occultBlood') && indicator.name !== i18n.global.t('views.urine.nitrite')
    );
  }
  return [];
}

// 获取正常范围的样式
function getNormalRangeStyle(indicator) {
  const range = indicatorRanges[indicator.name]?.normal || [0, 0];
  
  // 处理特殊情况：阴性/阳性指标
  if (typeof range === 'string') {
    return { left: '0%', width: '100%' };
  }
  
  if (!range || range.length !== 2) return { left: '0%', width: '0%' };
  
  const min = getScaleMin(indicator);
  const max = getScaleMax(indicator);
  const totalRange = max - min;
  
  const normalStart = ((range[0] - min) / totalRange) * 100;
  const normalWidth = ((range[1] - range[0]) / totalRange) * 100;
  
  return {
    left: `${normalStart}%`,
    width: `${normalWidth}%`
  };
}

// 获取指标值标记的样式
function getMarkerStyle(indicator) {
  const range = indicatorRanges[indicator.name]?.normal || [0, 0];
  
  // 处理特殊情况：阴性/阳性指标
  if (typeof range === 'string') {
    return { left: indicator.value === range ? '25%' : '75%' };
  }
  
  const min = getScaleMin(indicator);
  const max = getScaleMax(indicator);
  const totalRange = max - min;
  
  // 确保值在刻度范围内
  const value = Math.max(min, Math.min(max, indicator.value));
  const position = ((value - min) / totalRange) * 100;
  
  return { left: `${position}%` };
}

// 获取刻度最小值
function getScaleMin(indicator) {
  const range = indicatorRanges[indicator.name]?.normal || [0, 0];
  
  // 处理特殊情况：阴性/阳性指标
  if (typeof range === 'string') return 0;
  
  if (!range || range.length !== 2) return 0;
  
  // 设置最小值为正常范围下限的一半或0
  const minValue = Math.max(0, range[0] - (range[1] - range[0]) / 2);
  // 保留最多2位小数
  return Math.round(minValue * 100) / 100;
}

// 获取刻度最大值
function getScaleMax(indicator) {
  const range = indicatorRanges[indicator.name]?.normal || [0, 0];
  
  // 处理特殊情况：阴性/阳性指标
  if (typeof range === 'string') return 1;
  
  if (!range || range.length !== 2) return 100;
  
  // 设置最大值为正常范围上限的1.5倍
  const maxValue = range[1] + (range[1] - range[0]) / 2;
  // 保留最多1位小数
  return Math.round(maxValue * 10) / 10;
}

function getNegativeOrPositiveTranslation(value) {
  if (value === '阳性') {
    return i18n.global.t('views.urine.positive')
  }
  return i18n.global.t('views.urine.negative')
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

/* 分类容器 */
.category-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.category-section {
  border-bottom: 1px solid #ebeef5;
  padding-bottom: 20px;
}

.category-section:last-child {
  border-bottom: none;
}

.category-title {
  font-size: 16px;
  font-weight: bold;
  color: #409EFF;
  margin-bottom: 15px;
  padding-left: 10px;
  border-left: 3px solid #409EFF;
}

/* 指标网格 */
.indicators-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 15px;
}

/* 指标卡片 */
.indicator-card {
  background-color: #f9f9f9;
  border-radius: 8px;
  padding: 15px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.indicator-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.indicator-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.indicator-name {
  font-size: 14px;
  font-weight: bold;
  color: #606266;
}

.indicator-value-container {
  display: flex;
  align-items: baseline;
}

.indicator-value {
  font-size: 20px;
  font-weight: bold;
  color: #303133;
}

.indicator-unit {
  font-size: 12px;
  color: #909399;
  margin-left: 4px;
}

/* 进度条样式 */
.progress-container {
  margin-bottom: 10px;
}

.progress-bar-wrapper {
  margin-bottom: 5px;
}

.progress-bar-background {
  position: relative;
  height: 8px;
  background-color: #e4e7ed;
  border-radius: 4px;
  overflow: hidden;
}

.progress-bar-normal-range {
  position: absolute;
  height: 100%;
  background-color: rgba(103, 194, 58, 0.3);
  border-radius: 4px;
}

.progress-bar-marker {
  position: absolute;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  z-index: 1;
}

.progress-scale {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #909399;
}

/* 阴阳性指标样式 */
.boolean-indicator {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
}

.boolean-option {
  flex: 1;
  text-align: center;
  padding: 8px;
  background-color: #e4e7ed;
  color: #909399;
  border-radius: 4px;
  margin: 0 5px;
  font-size: 14px;
}

.boolean-option.active {
  background-color: #409EFF;
  color: white;
  font-weight: bold;
}

/* 状态样式 */
.indicator-status {
  font-size: 14px;
  font-weight: bold;
  padding: 4px 12px;
  border-radius: 12px;
  display: inline-block;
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

.status-normal.progress-bar-marker {
  background-color: #67c23a;
  border: 2px solid white;
}

.status-low.progress-bar-marker {
  background-color: #e6a23c;
  border: 2px solid white;
}

.status-high.progress-bar-marker {
  background-color: #f56c6c;
  border: 2px solid white;
}

.status-unknown.progress-bar-marker {
  background-color: #909399;
  border: 2px solid white;
}
</style>
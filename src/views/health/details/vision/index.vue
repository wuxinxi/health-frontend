<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <!-- 左眼视力指标仪表盘 -->
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>{{ $t('views.vision.leftEye.title') }}</span>
        </div>
      </template>
      <GaugeDashboard 
        :indicators="leftEyeIndicators" 
        :ranges="indicatorRanges" 
      />
    </el-card>
    
    <!-- 右眼视力指标仪表盘 -->
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>{{ $t('views.vision.rightEye.title') }}</span>
        </div>
      </template>
      <GaugeDashboard 
        :indicators="rightEyeIndicators" 
        :ranges="indicatorRanges" 
      />
    </el-card>
    
    <ReferenceRangeCard
      :reference-data="referenceData"
      :measurement-advice="measurementAdvice" />
    
    <TrendCard :chart-data="chartData" />
    
    <AiSuggestionCard
      :evaluation="aiEvaluation"
      :suggestions="suggestions" />
  </BaseLayout>
</template>

<script setup name="MedicalVisionDetail">
import { onMounted, ref, reactive, computed } from 'vue'
import { CHECK_TYPE } from '@/constants/check_type_constants'
import { useHealthContext } from '@/composables/useHealthContext'
import BaseLayout from '@/components/HealthDetail/BaseLayout.vue'
import ReferenceRangeCard from '@/components/HealthDetail/ReferenceRangeCard.vue'
import TrendCard from '@/components/HealthDetail/TrendCard.vue'
import AiSuggestionCard from '@/components/HealthDetail/AiSuggestionCard.vue'
import GaugeDashboard from '@/components/HealthDetail/GaugeDashboard.vue'
import i18n from '@/language'

import { getArchiveById } from "@/api/health/archive";
import { getInfoByCheckupId, getListByLatest } from "@/api/health/vision";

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

// 左眼仪表盘指标数据
const leftEyeIndicators = ref([])
// 右眼仪表盘指标数据
const rightEyeIndicators = ref([])
 
 // 注册 AI 上下文
 useHealthContext(computed(() => {
   if (!userInfo.value.id || leftEyeIndicators.value.length === 0) return null
   const leftEyeLabel = i18n.global.t('views.vision.context.leftEye')
   const rightEyeLabel = i18n.global.t('views.vision.context.rightEye')
   const leftData = leftEyeIndicators.value.map(item => ({ name: `${leftEyeLabel}-${item.name}`, value: item.value, unit: item.unit }))
   const rightData = rightEyeIndicators.value.map(item => ({ name: `${rightEyeLabel}-${item.name}`, value: item.value, unit: item.unit }))
   return {
     type: CHECK_TYPE.VISION,
     typeName: i18n.global.t('views.vision.title'),
     residentId: userInfo.value.id,
     residentName: userInfo.value.name,
     checkTime: checkTime.value,
     data: [...leftData, ...rightData]
   }
 }))

// 指标范围配置
const indicatorRanges = {
  // 指标范围（使用中文名称作为键名，与指标的name属性匹配）
  [i18n.global.t('views.vision.indicators.vision')]: { normal: [4.8, 5.2] },
  [i18n.global.t('views.vision.indicators.sphere')]: { normal: [-0.5, 0.5] },
  [i18n.global.t('views.vision.indicators.cylinder')]: { normal: [-0.5, 0.5] },
  [i18n.global.t('views.vision.indicators.axis')]: { normal: [0, 180] },
  default: { normal: [0, 100] }
}

const referenceData = ref([
  {
    index: i18n.global.t('views.vision.indicators.vision'),
    low: '< 4.8',
    normal: '4.8-5.2',
    high: '> 5.2',
    description: i18n.global.t('views.vision.ranges.vision.description')
  },
  {
    index: i18n.global.t('views.vision.indicators.sphere'),
    low: '< -0.5',
    normal: '-0.5~0.5',
    high: '> 0.5',
    description: i18n.global.t('views.vision.ranges.sphere.description')
  },
  {
    index: i18n.global.t('views.vision.indicators.cylinder'),
    low: '< -0.5',
    normal: '-0.5~0.5',
    high: '> 0.5',
    description: i18n.global.t('views.vision.ranges.cylinder.description')
  },
  {
    index: i18n.global.t('views.vision.indicators.axis'),
    low: '0°',
    normal: '0-180°',
    high: '> 180°',
    description: i18n.global.t('views.vision.ranges.axis.description')
  }
])

const measurementAdvice = ref(i18n.global.t('views.vision.measurementAdvice'))

const aiEvaluation = ref('')
const suggestions = ref([
  i18n.global.t('views.vision.suggestions.habit'),
  i18n.global.t('views.vision.suggestions.rest'),
  i18n.global.t('views.vision.suggestions.diet'),
  i18n.global.t('views.vision.suggestions.checkup')
])

const chartData = reactive({
  labels: [],
  datasets: [
    {
      label: i18n.global.t('views.vision.chart.leftEye'),
      data: [],
      borderColor: '#FF6384'
    },
    {
      label: i18n.global.t('views.vision.chart.rightEye'),
      data: [],
      borderColor: '#36A2EB'
    }
  ]
})

onMounted(() => {
  const stateMeta = route.query
  const checkupId = route.params.id
  const archiveId = atob(stateMeta.ARCHIVE)
  getArchiveInfo(archiveId)
  getVisionInfo(checkupId)
  const query = {archiveId: archiveId}
  getVisionListByLatest(query)
})

function getArchiveInfo(archiveId) {
  getArchiveById(archiveId).then((response) => {
    userInfo.value = response.data
  })
}

function getVisionInfo(checkupId) {
  getInfoByCheckupId(checkupId).then((response) => {
    const visionInfo = response.data
    checkTime.value = visionInfo.measuredAt
    aiEvaluation.value = visionInfo.aiSuggestion
    
    // 处理视力数据
    processVisionData(visionInfo)
  })
}

// 处理视力数据
function processVisionData(data) {
  if (!data) return

  // 左眼指标
  leftEyeIndicators.value = [
    {
      name: i18n.global.t('views.vision.indicators.vision'),
      value: data.eleft,
      unit: '',
      key: 'leftVision'
    },
    {
      name: i18n.global.t('views.vision.indicators.sphere'),
      value: data.qjsLeft,
      unit: 'D',
      key: 'leftSph'
    },
    {
      name: i18n.global.t('views.vision.indicators.cylinder'),
      value: data.zdaLeft,
      unit: 'D',
      key: 'leftCyl'
    },
    {
      name: i18n.global.t('views.vision.indicators.axis'),
      value: data.zjcLeft,
      unit: '°',
      key: 'leftAxis'
    }
  ];
  
  // 右眼指标
  rightEyeIndicators.value = [
    {
      name: i18n.global.t('views.vision.indicators.vision'),
      value: data.eright,
      unit: '',
      key: 'rightVision'
    },
    {
      name: i18n.global.t('views.vision.indicators.sphere'),
      value: data.qjsRight,
      unit: 'D',
      key: 'rightSph'
    },
    {
      name: i18n.global.t('views.vision.indicators.cylinder'),
      value: data.zdaRight,
      unit: 'D',
      key: 'rightCyl'
    },
    {
      name: i18n.global.t('views.vision.indicators.axis'),
      value: data.zjcRight,
      unit: '°',
      key: 'rightAxis'
    }
  ];
}

function getVisionListByLatest(query) {
  getListByLatest(query).then((response) => {
    const visionList = response.rows
    chartData.labels = visionList.map(item => item.measuredAt)
    chartData.datasets[0].data = visionList.map(item => item.eleft)
    chartData.datasets[1].data = visionList.map(item => item.eright)
  })
}


</script>

<style scoped>
.box-card {
  margin-bottom: 20px;
  border: 1px solid #f1f5f9;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.03);
}

.vision-dashboard {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-around;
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
  background: linear-gradient(90deg, #67C23A, #85CE61);
}

.status-low {
  background: linear-gradient(90deg, #E6A23C, #F7B84F);
}

.status-high {
  background: linear-gradient(90deg, #F56C6C, #F78989);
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
  background-image: linear-gradient(
    45deg,
    rgba(255, 255, 255, 0.15) 25%,
    transparent 25%,
    transparent 50%,
    rgba(255, 255, 255, 0.15) 50%,
    rgba(255, 255, 255, 0.15) 75%,
    transparent 75%,
    transparent
  );
  animation: progress-animation 1s linear infinite;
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
.vision-dashboard {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-around;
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
  background: linear-gradient(90deg, #67C23A, #85CE61);
}

.status-low {
  background: linear-gradient(90deg, #E6A23C, #F7B84F);
}

.status-high {
  background: linear-gradient(90deg, #F56C6C, #F78989);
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
  background-image: linear-gradient(
    45deg,
    rgba(255, 255, 255, 0.15) 25%,
    transparent 25%,
    transparent 50%,
    rgba(255, 255, 255, 0.15) 50%,
    rgba(255, 255, 255, 0.15) 75%,
    transparent 75%,
    transparent
  );
  animation: progress-animation 1s linear infinite;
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
</style>

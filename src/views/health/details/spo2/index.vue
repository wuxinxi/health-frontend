<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <IndicatorCard
      title="血氧指标"
      :indicators="spo2Indicators"
      :ranges="indicatorRanges"
      :col-span="12" />
    
    <ReferenceRangeCard
      :reference-data="referenceData"
      :measurement-advice="measurementAdvice" />
    
    <TrendCard :chart-data="chartData" />
    
    <AiSuggestionCard
      :evaluation="aiEvaluation"
      :suggestions="suggestions" />
  </BaseLayout>
</template>

<script setup name="MedicalSpoDetail">
import { onMounted, ref, reactive } from 'vue'
import BaseLayout from '@/components/HealthDetail/BaseLayout.vue'
import IndicatorCard from '@/components/HealthDetail/IndicatorCard.vue'
import ReferenceRangeCard from '@/components/HealthDetail/ReferenceRangeCard.vue'
import TrendCard from '@/components/HealthDetail/TrendCard.vue'
import AiSuggestionCard from '@/components/HealthDetail/AiSuggestionCard.vue'

import { getArchiveById } from "@/api/health/archive";
import { getInfoByCheckupId, getListByLatest } from "@/api/health/spo2";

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

// 血氧指标
const spo2Indicators = ref([
  { name: '血氧饱和度', value: 0, key: 'bloodOxygenSaturation', unit: '%' },
  { name: '心率', value: 0, key: 'heartRate', unit: 'bpm' }
])

// 指标范围配置
const indicatorRanges = {
  '血氧饱和度': {
    normal: [95, 100]
  },
  '心率': {
    normal: [60, 100]
  }
}

const referenceData = ref([
  {
    index: '血氧饱和度',
    low: '< 95%',
    normal: '95-100%',
    high: '-',
    description: '反映血液中携带氧气的能力'
  },
  {
    index: '心率',
    low: '< 60',
    normal: '60-100',
    high: '> 100',
    description: '反映心脏跳动的频率'
  }
])

const measurementAdvice = ref('测量时保持安静，避免剧烈运动后立即测量，手指要保持清洁干燥。')

const aiEvaluation = ref('')
const suggestions = ref([
  '保持规律作息，确保充足睡眠',
  '适度运动，增强心肺功能',
  '保持良好的生活习惯，避免吸烟',
  '如有不适及时就医'
])

const chartData = reactive({
  labels: [],
  datasets: [
    {
      label: '血氧饱和度',
      data: [],
      borderColor: '#FF6384'
    },
    {
      label: '心率',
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
  getSpo2Info(checkupId)
  const query = {archiveId: archiveId}
  getSpo2ListByLatest(query)
})

function getArchiveInfo(archiveId) {
  getArchiveById(archiveId).then((response) => {
    userInfo.value = response.data
  })
}

function getSpo2Info(checkupId) {
  getInfoByCheckupId(checkupId).then((response) => {
    const spo2Info = response.data
    checkTime.value = spo2Info.measuredAt
    aiEvaluation.value = spo2Info.aiSuggestion
    
    // 更新血氧指标
    spo2Indicators.value.forEach(indicator => {
      indicator.value = spo2Info[indicator.key]
    })
  })
}

function getSpo2ListByLatest(query) {
  getListByLatest(query).then((response) => {
    const spo2List = response.rows
    chartData.labels = spo2List.map(item => item.measuredAt)
    // 更新两个指标的历史数据
    chartData.datasets[0].data = spo2List.map(item => item.bloodOxygenSaturation)
    chartData.datasets[1].data = spo2List.map(item => item.heartRate)
  })
}
</script>
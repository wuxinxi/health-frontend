<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <IndicatorCard
      title="体温指标"
      :indicators="indicators"
      :ranges="indicatorRanges"
      :col-span="8" />
    
    <ReferenceRangeCard
      :reference-data="referenceData"
      :measurement-advice="measurementAdvice" />
    
    <TrendCard :chart-data="chartData" />
    
    <AiSuggestionCard
      :evaluation="aiEvaluation"
      :suggestions="suggestions" />
  </BaseLayout>
</template>

<script setup name="MedicalTemperatureDetail">
import { onMounted, ref, reactive } from 'vue'
import BaseLayout from '@/components/HealthDetail/BaseLayout.vue'
import IndicatorCard from '@/components/HealthDetail/IndicatorCard.vue'
import ReferenceRangeCard from '@/components/HealthDetail/ReferenceRangeCard.vue'
import TrendCard from '@/components/HealthDetail/TrendCard.vue'
import AiSuggestionCard from '@/components/HealthDetail/AiSuggestionCard.vue'

import { getArchiveById } from "@/api/health/archive";
import { getInfoByCheckupId, getListByLatest } from "@/api/health/temperature";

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

const indicators = ref([
  { name: '体温', value: 0, unit: '°C' }
])

const indicatorRanges = {
  '体温': {
    normal: [36.3, 37.2]
  }
}

const referenceData = ref([
  {
    index: '体温',
    low: '< 36.3°C',
    normal: '36.3-37.2°C',
    high: '> 37.2°C',
    description: '反映人体核心温度，是重要的生命体征指标'
  }
])

const measurementAdvice = ref('建议在休息状态下测量，避免剧烈运动后立即测量。测量部位保持干燥清洁，确保温度计正确放置。')

const aiEvaluation = ref('')
const suggestions = ref([
  '保持规律作息，注意保暖',
  '适度运动，增强体质',
  '如有发热症状，及时就医'
])

const chartData = reactive({
  labels: [],
  datasets: [{
    label: '体温',
    data: [],
    borderColor: '#FF6384'
  }]
})

onMounted(() => {
  const stateMeta = route.query
  const checkupId = route.params.id
  const archiveId = atob(stateMeta.ARCHIVE)
  getArchiveInfo(archiveId)
  getTemperatureInfo(checkupId)
  const query = {archiveId: archiveId}
  getTemperatureListByLatest(query)
})

function getArchiveInfo(archiveId) {
  getArchiveById(archiveId).then((response) => {
    userInfo.value = response.data
  })
}

function getTemperatureInfo(checkupId) {
  getInfoByCheckupId(checkupId).then((response) => {
    const tempInfo = response.data
    checkTime.value = tempInfo.measuredAt
    aiEvaluation.value = tempInfo.aiSuggestion
    indicators.value[0].value = tempInfo.temperature
  })
}

function getTemperatureListByLatest(query) {
  getListByLatest(query).then((response) => {
    const tempList = response.rows
    chartData.labels = tempList.map(item => item.measuredAt)
    chartData.datasets[0].data = tempList.map(item => item.temperature)
  })
}
</script>
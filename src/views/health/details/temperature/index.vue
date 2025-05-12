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
import { getString } from '@/language';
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
  { name: getString('views.temperature.indicators.temperature'), value: 0, unit: '°C' }
]);

const indicatorRanges = {
  [getString('views.temperature.indicators.temperature')]: {
    normal: [36.3, 37.2]
  }
};

const referenceData = ref([
  {
    index: getString('views.temperature.indicators.temperature'),
    low: getString('views.temperature.referenceData.low'),
    normal: getString('views.temperature.referenceData.normal'),
    high: getString('views.temperature.referenceData.high'),
    description: getString('views.temperature.referenceData.description')
  }
]);

const measurementAdvice = ref(getString('views.temperature.measurementAdvice'));

const suggestions = ref([
  getString('views.temperature.suggestions.regular'),
  getString('views.temperature.suggestions.exercise'),
  getString('views.temperature.suggestions.fever')
]);

const chartData = reactive({
  labels: [],
  datasets: [{
    label: getString('views.temperature.chartData.label'),
    data: [],
    borderColor: '#FF6384'
  }]
});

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
<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <IndicatorCard
      :title="$t('views.temperature.title')"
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
import i18n from '@/language';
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
const aiEvaluation = ref('')

const indicators = ref([
  { name: i18n.global.t('views.temperature.indicators.temperature'), value: 0, unit: '°C' }
]);

const indicatorRanges = {
  [i18n.global.t('views.temperature.indicators.temperature')]: {
    normal: [36.3, 37.2]
  }
};

const referenceData = ref([
  {
    index: i18n.global.t('views.temperature.indicators.temperature'),
    low: '< 36.3°C',
    normal: '36.3-37.2°C',
    high: '> 37.2°C',
    description: i18n.global.t('views.temperature.referenceData.description')
  }
]);

const measurementAdvice = ref(i18n.global.t('views.temperature.measurementAdvice'));

const suggestions = ref([
  i18n.global.t('views.temperature.suggestions.regular'),
  i18n.global.t('views.temperature.suggestions.exercise'),
  i18n.global.t('views.temperature.suggestions.fever')
]);

const chartData = reactive({
  labels: [],
  datasets: [{
    label: i18n.global.t('views.temperature.chartData.label'),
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
<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <IndicatorCard
      :title="$t('views.temperature.title')"
      :indicators="indicators"
      :ranges="temperatureIndicatorRanges"
      :col-span="8" />
    
    <ReferenceRangeCard
      :reference-data="temperatureReferenceData"
      :measurement-advice="measurementAdvice" />
    
    <TrendCard :chart-data="chartData" />
    
    <AiSuggestionCard
      :evaluation="aiEvaluation"
      :suggestions="suggestions" />
  </BaseLayout>
</template>

<script setup name="MedicalTemperatureDetail">
import { getArchiveById } from "@/api/health/archive"
import { getInfoByCheckupId, getListByLatest } from "@/api/health/temperature"
import AiSuggestionCard from '@/components/HealthDetail/AiSuggestionCard.vue'
import BaseLayout from '@/components/HealthDetail/BaseLayout.vue'
import IndicatorCard from '@/components/HealthDetail/IndicatorCard.vue'
import ReferenceRangeCard from '@/components/HealthDetail/ReferenceRangeCard.vue'
import TrendCard from '@/components/HealthDetail/TrendCard.vue'
import { temperatureIndicatorRanges, temperatureReferenceData } from '@/config/indicatorRanges'
import { onMounted, reactive, ref, computed } from 'vue'
import { useHealthContext } from '@/composables/useHealthContext'
import { CHECK_TYPE } from '@/constants/check_type_constants'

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
const aiEvaluation = ref('')

const indicators = ref([
  { name: i18n.global.t('views.temperature.indicators.temperature'), value: 0, unit: '°C' }
]);

// 注册 AI 上下文
useHealthContext(computed(() => {
  if (!userInfo.value.id || indicators.value[0].value === 0) return null
  return {
    type: CHECK_TYPE.AH,
    typeName: i18n.global.t('views.temperature.title'),
    residentId: userInfo.value.id,
    residentName: userInfo.value.name,
    checkTime: checkTime.value,
    data: indicators.value.map(item => ({ name: item.name, value: item.value, unit: item.unit }))
  }
}))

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
<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <IndicatorCard
      :title="$t('views.cho.title')"
      :indicators="cholesterolIndicators"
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

<script setup name="MedicalChoDetail">
import { onMounted, ref, reactive } from 'vue'
import BaseLayout from '@/components/HealthDetail/BaseLayout.vue'
import IndicatorCard from '@/components/HealthDetail/IndicatorCard.vue'
import ReferenceRangeCard from '@/components/HealthDetail/ReferenceRangeCard.vue'
import TrendCard from '@/components/HealthDetail/TrendCard.vue'
import AiSuggestionCard from '@/components/HealthDetail/AiSuggestionCard.vue'

import { getArchiveById } from "@/api/health/archive";
import { getInfoByCheckupId, getListByLatest } from "@/api/health/cholesterol";
import i18n from '@/language';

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

// 胆固醇指标
const cholesterolIndicators = ref([
  { name: i18n.global.t('views.cho.indicators.cholesterol'), value: 0, key: 'cholesterol', unit: i18n.global.t('views.cho.units.mmolL') }
])

onMounted(() => {
  const stateMeta = route.query
  const checkupId = route.params.id
  const archiveId = atob(stateMeta.ARCHIVE)
  getArchiveInfo(archiveId)
  getCholesterolInfo(checkupId)
  const query = {archiveId: archiveId}
  getCholesterolListByLatest(query)
})

function getArchiveInfo(archiveId) {
  getArchiveById(archiveId).then((response) => {
    userInfo.value = response.data
  })
}

function getCholesterolInfo(checkupId) {
  getInfoByCheckupId(checkupId).then((response) => {
    const cholesterolInfo = response.data
    checkTime.value = cholesterolInfo.measuredAt
    aiEvaluation.value = cholesterolInfo.aiSuggestion
    
    // 更新胆固醇指标
    cholesterolIndicators.value.forEach(indicator => {
      indicator.value = cholesterolInfo[indicator.key]
    })
  })
}

function getCholesterolListByLatest(query) {
  getListByLatest(query).then((response) => {
    const cholesterolList = response.rows
    chartData.labels = cholesterolList.map(item => item.measuredAt)
    // 更新胆固醇指标的历史数据
    chartData.datasets[0].data = cholesterolList.map(item => item.cholesterol)
  })
}

const referenceData = ref([
  {
    index: i18n.global.t('views.cho.indicators.cholesterol'),
    low: '< 3.1',
    normal: '3.1-5.7',
    high: '> 5.7',
    description: i18n.global.t('views.cho.ranges.cholesterol.description')
  }
])

const measurementAdvice = ref(i18n.global.t('views.cho.measurementAdvice'))

const aiEvaluation = ref('')
const suggestions = ref([
  i18n.global.t('views.cho.suggestions.diet'),
  i18n.global.t('views.cho.suggestions.exercise'),
  i18n.global.t('views.cho.suggestions.lifestyle'),
  i18n.global.t('views.cho.suggestions.checkup')
])

const chartData = reactive({
  labels: [],
  datasets: [
    {
      label: i18n.global.t('views.cho.indicators.cholesterol'),
      data: [],
      borderColor: '#FF6384'
    }
  ]
})

const indicatorRanges = {
  [i18n.global.t('views.cho.indicators.cholesterol')]: {
    normal: [3.1, 5.7]
  }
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
.el-card {
  margin-bottom: 15px;
}
.indicator-name {
  font-size: 14px;
  color: #606266;
}
</style>
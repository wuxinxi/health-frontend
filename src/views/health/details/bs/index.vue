<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <IndicatorCard
      :title="$t('views.bs.title')"
      :indicators="bsIndicators"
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

<script setup name="MedicalBsDetail">
import { onMounted, ref, reactive } from 'vue'
import BaseLayout from '@/components/HealthDetail/BaseLayout.vue'
import IndicatorCard from '@/components/HealthDetail/IndicatorCard.vue'
import ReferenceRangeCard from '@/components/HealthDetail/ReferenceRangeCard.vue'
import TrendCard from '@/components/HealthDetail/TrendCard.vue'
import AiSuggestionCard from '@/components/HealthDetail/AiSuggestionCard.vue'

import { getArchiveById } from "@/api/health/archive";
import { getInfoByCheckupId, getListByLatest } from "@/api/health/bs";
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

// 血糖指标
const bsIndicators = ref([
  { name: i18n.global.t('views.bs.indicators.bs'), value: 0, key: 'bs', unit: i18n.global.t('views.bs.units.mmolL') }
])

onMounted(() => {
  const stateMeta = route.query
  const checkupId = route.params.id
  const archiveId = atob(stateMeta.ARCHIVE)
  getArchiveInfo(archiveId)
  getBsInfo(checkupId)
  const query = {archiveId: archiveId}
  getBsListByLatest(query)
})

function getArchiveInfo(archiveId) {
  getArchiveById(archiveId).then((response) => {
    userInfo.value = response.data
  })
}

function getBsInfo(checkupId) {
  getInfoByCheckupId(checkupId).then((response) => {
    const bsInfo = response.data
    checkTime.value = bsInfo.measuredAt
    aiEvaluation.value = bsInfo.aiSuggestion
    
    // 更新血糖指标
    bsIndicators.value.forEach(indicator => {
      indicator.value = bsInfo[indicator.key]
    })
  })
}

function getBsListByLatest(query) {
  getListByLatest(query).then((response) => {
    const bsList = response.rows
    chartData.labels = bsList.map(item => item.measuredAt)
    // 更新血糖指标的历史数据
    chartData.datasets[0].data = bsList.map(item => item.bs)
  })
}

const referenceData = ref([
  {
    index: i18n.global.t('views.bs.ranges.fasting.title'),
    low: '< 3.9',
    normal: '3.9-6.1',
    high: '> 6.1',
    description: i18n.global.t('views.bs.ranges.fasting.description')
  },
  {
    index: i18n.global.t('views.bs.ranges.postprandial.title'),
    low: '< 3.9',
    normal: '3.9-7.8',
    high: '> 7.8',
    description: i18n.global.t('views.bs.ranges.postprandial.description')
  },
  {
    index: i18n.global.t('views.bs.ranges.random.title'),
    low: '< 3.9',
    normal: '3.9-11.1',
    high: '> 11.1',
    description: i18n.global.t('views.bs.ranges.random.description')
  }
])

const measurementAdvice = ref(i18n.global.t('views.bs.measurementAdvice'))

const aiEvaluation = ref('')
const suggestions = ref([
  i18n.global.t('views.bs.suggestions.diet'),
  i18n.global.t('views.bs.suggestions.exercise'),
  i18n.global.t('views.bs.suggestions.lifestyle'),
  i18n.global.t('views.bs.suggestions.monitoring'),
  i18n.global.t('views.bs.suggestions.weight')
])

const chartData = reactive({
  labels: [],
  datasets: [
    {
      label: i18n.global.t('views.bs.indicators.bs'),
      data: [],
      borderColor: '#FF6384'
    }
  ]
})

const indicatorRanges = {
  [i18n.global.t('views.bs.indicators.bs')]: {
    normal: [3.9, 6.1]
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
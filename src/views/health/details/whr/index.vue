<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <IndicatorCard
      :title="$t('views.whr.title')"
      :indicators="whrIndicators"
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

<script setup name="MedicalWhrDetail">
import { onMounted, ref, reactive } from 'vue'
import BaseLayout from '@/components/HealthDetail/BaseLayout.vue'
import IndicatorCard from '@/components/HealthDetail/IndicatorCard.vue'
import ReferenceRangeCard from '@/components/HealthDetail/ReferenceRangeCard.vue'
import TrendCard from '@/components/HealthDetail/TrendCard.vue'
import AiSuggestionCard from '@/components/HealthDetail/AiSuggestionCard.vue'

import i18n from '@/language'

import { getArchiveById } from "@/api/health/archive";
import { getInfoByCheckupId, getListByLatest } from "@/api/health/whr";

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

// 腰臀比指标
const whrIndicators = ref([
  { name: i18n.global.t('views.whr.indicators.waistLine'), value: 0, key: 'waistLine', unit: 'cm' },
  { name: i18n.global.t('views.whr.indicators.hipLine'), value: 0, key: 'hipLine', unit: 'cm' },
  { name: i18n.global.t('views.whr.indicators.ratio'), value: 0, key: 'ratio', unit: '' }
])

// 指标范围配置
const indicatorRanges = {
  [i18n.global.t('views.whr.indicators.waistLine')]: { normal: [70, 85] },
  [i18n.global.t('views.whr.indicators.hipLine')]: { normal: [90, 100] },
  [i18n.global.t('views.whr.indicators.ratio')]: { normal: [0.75, 0.85] },
  default: { normal: [0, 100] }
}

const referenceData = ref([
  {
    index: i18n.global.t('views.whr.indicators.waistLine'),
    low: '< 70',
    normal: '70-85',
    high: '> 85',
    description: i18n.global.t('views.whr.descriptions.waistLine')
  },
  {
    index: i18n.global.t('views.whr.indicators.hipLine'),
    low: '< 90',
    normal: '90-100',
    high: '> 100',
    description: i18n.global.t('views.whr.descriptions.hipLine')
  },
  {
    index: i18n.global.t('views.whr.indicators.ratio'),
    low: '< 0.75',
    normal: '0.75-0.85',
    high: '> 0.85',
    description: i18n.global.t('views.whr.descriptions.ratio')
  }
])

const measurementAdvice = ref(i18n.global.t('views.whr.measurementAdvice'))

const aiEvaluation = ref('')
const suggestions = ref([
  i18n.global.t('views.whr.suggestions.diet'),
  i18n.global.t('views.whr.suggestions.exercise'),
  i18n.global.t('views.whr.suggestions.lifestyle'),
  i18n.global.t('views.whr.suggestions.checkup')
])

const chartData = reactive({
  labels: [],
  datasets: [
    {
      label: i18n.global.t('views.whr.indicators.waistLine'),
      data: [],
      borderColor: '#FF6384'
    },
    {
      label: i18n.global.t('views.whr.indicators.hipLine'),
      data: [],
      borderColor: '#36A2EB'
    },
    {
      label: i18n.global.t('views.whr.indicators.ratio'),
      data: [],
      borderColor: '#4BC0C0'
    }
  ]
})

onMounted(() => {
  const stateMeta = route.query
  const checkupId = route.params.id
  const archiveId = atob(stateMeta.ARCHIVE)
  getArchiveInfo(archiveId)
  getWhrInfo(checkupId)
  const query = {archiveId: archiveId}
  getWhrListByLatest(query)
})

function getArchiveInfo(archiveId) {
  getArchiveById(archiveId).then((response) => {
    userInfo.value = response.data
  })
}

function getWhrInfo(checkupId) {
  getInfoByCheckupId(checkupId).then((response) => {
    const whrInfo = response.data
    checkTime.value = whrInfo.measuredAt
    aiEvaluation.value = whrInfo.aiSuggestion
    
    // 更新腰臀比指标
    whrIndicators.value.forEach(indicator => {
      indicator.value = whrInfo[indicator.key]
    })
  })
}

function getWhrListByLatest(query) {
  getListByLatest(query).then((response) => {
    const whrList = response.rows
    chartData.labels = whrList.map(item => item.measuredAt)
    // 更新三个指标的历史数据
    chartData.datasets[0].data = whrList.map(item => item.waistLine)
    chartData.datasets[1].data = whrList.map(item => item.hipLine)
    chartData.datasets[2].data = whrList.map(item => item.ratio)
  })
}
</script>
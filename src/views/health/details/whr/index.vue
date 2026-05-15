<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <IndicatorCard
      :title="$t('views.whr.title')"
      :indicators="whrIndicators"
      :ranges="whrIndicatorRanges"
      :col-span="8" />
    
    <ReferenceRangeCard
      :reference-data="whrReferenceData"
      :measurement-advice="measurementAdvice" />
    
    <TrendCard :chart-data="chartData" />
    
    <AiSuggestionCard
      :evaluation="aiEvaluation"
      :suggestions="suggestions" />
  </BaseLayout>
</template>

<script setup name="MedicalWhrDetail">
import { onMounted, ref, reactive, computed } from 'vue'
import { CHECK_TYPE } from '@/constants/check_type_constants'
import { useHealthContext } from '@/composables/useHealthContext'
import AiSuggestionCard from '@/components/HealthDetail/AiSuggestionCard.vue'
import BaseLayout from '@/components/HealthDetail/BaseLayout.vue'
import IndicatorCard from '@/components/HealthDetail/IndicatorCard.vue'
import ReferenceRangeCard from '@/components/HealthDetail/ReferenceRangeCard.vue'
import TrendCard from '@/components/HealthDetail/TrendCard.vue'
import { whrIndicatorRanges, whrReferenceData } from '@/config/indicatorRanges'

import i18n from '@/language'

import { getArchiveById } from "@/api/health/archive"
import { getInfoByCheckupId, getListByLatest } from "@/api/health/whr"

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
 
 // 注册 AI 上下文
 useHealthContext(computed(() => {
   if (!userInfo.value.id || whrIndicators.value[0].value === 0) return null
   return {
     type: CHECK_TYPE.WAIST,
     typeName: i18n.global.t('views.whr.title'),
     residentId: userInfo.value.id,
     residentName: userInfo.value.name,
     checkTime: checkTime.value,
     data: whrIndicators.value.map(item => ({ name: item.name, value: item.value, unit: item.unit }))
   }
 }))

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
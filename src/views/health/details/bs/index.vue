<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <IndicatorCard
      :title="getString('views.bs.title')"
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
import { getString } from '@/language';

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
  { name: getString('views.bs.indicators.bs'), value: 0, key: 'bs', unit: getString('views.bs.units.mmolL') }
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
    index: getString('views.bs.ranges.fasting.title'),
    low: getString('views.bs.ranges.fasting.low'),
    normal: getString('views.bs.ranges.fasting.normal'),
    high: getString('views.bs.ranges.fasting.high'),
    description: getString('views.bs.ranges.fasting.description')
  },
  {
    index: getString('views.bs.ranges.postprandial.title'),
    low: getString('views.bs.ranges.postprandial.low'),
    normal: getString('views.bs.ranges.postprandial.normal'),
    high: getString('views.bs.ranges.postprandial.high'),
    description: getString('views.bs.ranges.postprandial.description')
  },
  {
    index: getString('views.bs.ranges.random.title'),
    low: getString('views.bs.ranges.random.low'),
    normal: getString('views.bs.ranges.random.normal'),
    high: getString('views.bs.ranges.random.high'),
    description: getString('views.bs.ranges.random.description')
  }
])

const measurementAdvice = ref(getString('views.bs.measurementAdvice'))

const aiEvaluation = ref('')
const suggestions = ref([
  getString('views.bs.suggestions.diet'),
  getString('views.bs.suggestions.exercise'),
  getString('views.bs.suggestions.lifestyle'),
  getString('views.bs.suggestions.monitoring'),
  getString('views.bs.suggestions.weight')
])

const chartData = reactive({
  labels: [],
  datasets: [
    {
      label: getString('views.bs.indicators.bs'),
      data: [],
      borderColor: '#FF6384'
    }
  ]
})

const indicatorRanges = {
  [getString('views.bs.indicators.bs')]: {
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
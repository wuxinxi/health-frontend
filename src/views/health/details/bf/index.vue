<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <IndicatorCard
      :title="$t('views.bf.title')"
      :indicators="lipidIndicators"
      :ranges="indicatorRanges"
      :col-span="6" />
    
    <ReferenceRangeCard
      :reference-data="referenceData"
      :measurement-advice="measurementAdvice" />
    
    <TrendCard :chart-data="chartData" />
    
    <AiSuggestionCard
      :evaluation="aiEvaluation"
      :suggestions="suggestions" />
  </BaseLayout>
</template>

<script setup name="MedicalBfDetail">
import { onMounted, ref, reactive } from 'vue'
import BaseLayout from '@/components/HealthDetail/BaseLayout.vue'
import IndicatorCard from '@/components/HealthDetail/IndicatorCard.vue'
import ReferenceRangeCard from '@/components/HealthDetail/ReferenceRangeCard.vue'
import TrendCard from '@/components/HealthDetail/TrendCard.vue'
import AiSuggestionCard from '@/components/HealthDetail/AiSuggestionCard.vue'

import { getArchiveById } from "@/api/health/archive";
import { getInfoByCheckupId, getListByLatest } from "@/api/health/bf";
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

// 血脂指标
const lipidIndicators = ref([
  { name: i18n.global.t('views.bf.indicators.cholesterol'), value: 0, key: 'cholesterol', unit: 'mmol/L' },
  { name: i18n.global.t('views.bf.indicators.hdl'), value: 0, key: 'hdl', unit: 'mmol/L' },
  { name: i18n.global.t('views.bf.indicators.ldl'), value: 0, key: 'ldl', unit: 'mmol/L' },
  { name: i18n.global.t('views.bf.indicators.trig'), value: 0, key: 'trig', unit: 'mmol/L' }
])

onMounted(() => {
  const stateMeta = route.query
  const checkupId = route.params.id
  const archiveId = atob(stateMeta.ARCHIVE)
  getArchiveInfo(archiveId)
  getBfInfo(checkupId)
  const query = {archiveId: archiveId}
  getBfListByLatest(query)
})

function getArchiveInfo(archieId) {
  getArchiveById(archieId).then((response) => {
    userInfo.value = response.data
  })
}

function getBfInfo(checkupId) {
  getInfoByCheckupId(checkupId).then((response) => {
    const lipidsInfo = response.data
    checkTime.value = lipidsInfo.measuredAt
    aiEvaluation.value = lipidsInfo.aiSuggestion
    
    // 更新血脂指标
    lipidIndicators.value.forEach(indicator => {
      indicator.value = lipidsInfo[indicator.key]
    })
  })
}

function getBfListByLatest(query) {
  getListByLatest(query).then((response) => {
    const lipidsList = response.rows
    chartData.labels = lipidsList.map(item => item.measuredAt)
    // 更新四个指标的历史数据
    chartData.datasets[0].data = lipidsList.map(item => item.cholesterol)
    chartData.datasets[1].data = lipidsList.map(item => item.hdl)
    chartData.datasets[2].data = lipidsList.map(item => item.ldl)
    chartData.datasets[3].data = lipidsList.map(item => item.trig)
  })
}

const referenceData = ref([
  {
    index: i18n.global.t('views.bf.indicators.cholesterol'),
    low: '< 3.1',
    normal: '3.1-5.7',
    high: '> 5.7',
    description: i18n.global.t('views.bf.descriptions.cholesterol')
  },
  {
    index: i18n.global.t('views.bf.indicators.hdl'),
    low: '< 1.0',
    normal: '1.0-2.0',
    high: '> 2.0',
    description: i18n.global.t('views.bf.descriptions.hdl')
  },
  {
    index: i18n.global.t('views.bf.indicators.ldl'),
    low: '< 0',
    normal: '0-3.4',
    high: '> 3.4',
    description: i18n.global.t('views.bf.descriptions.ldl')
  },
  {
    index: i18n.global.t('views.bf.indicators.trig'),
    low: '< 0.4',
    normal: '0.4-1.7',
    high: '> 1.7',
    description: i18n.global.t('views.bf.descriptions.trig')
  }
])

const measurementAdvice = ref(i18n.global.t('views.bf.measurementAdvice'))

const aiEvaluation = ref('')
const suggestions = ref([
  i18n.global.t('views.bf.suggestions.diet'),
  i18n.global.t('views.bf.suggestions.exercise'),
  i18n.global.t('views.bf.suggestions.lifestyle'),
  i18n.global.t('views.bf.suggestions.checkup')
])

const chartData = reactive({
  labels: [],
  datasets: [
    {
      label: i18n.global.t('views.bf.indicators.cholesterol'),
      data: [],
      borderColor: '#FF6384'
    },
    {
      label: i18n.global.t('views.bf.indicators.hdl'),
      data: [],
      borderColor: '#36A2EB'
    },
    {
      label: i18n.global.t('views.bf.indicators.ldl'),
      data: [],
      borderColor: '#4BC0C0'
    },
    {
      label: i18n.global.t('views.bf.indicators.trig'),
      data: [],
      borderColor: '#FF9F40'
    }
  ]
})
const indicatorRanges = {
  [i18n.global.t('views.bf.indicators.cholesterol')]: {
    normal: [3.1, 5.7]
  },
  [i18n.global.t('views.bf.indicators.hdl')]: {
    normal: [1.0, 2.0]
  },
  [i18n.global.t('views.bf.indicators.ldl')]: {
    normal: [0, 3.4]
  },
  [i18n.global.t('views.bf.indicators.trig')]: {
    normal: [0.4, 1.7]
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
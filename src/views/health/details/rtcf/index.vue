<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <BodyCompositionVisual :data="rtcfData" />
    
    <ReferenceRangeCard
      :reference-data="referenceData"
      :measurement-advice="$t('views.rtcf.measurementAdvice')" />
    
    <TrendCard :chart-data="chartData" default-type="bar"/>
    
    <AiSuggestionCard
      :evaluation="aiEvaluation"
      :suggestions="suggestions" />
  </BaseLayout>
</template>

<script setup name="MedicalRtcfDetail">
import { onMounted, ref, reactive, computed } from 'vue'
import BaseLayout from '@/components/HealthDetail/BaseLayout.vue'
import BodyCompositionVisual from '@/components/HealthDetail/BodyCompositionVisual.vue'
import ReferenceRangeCard from '@/components/HealthDetail/ReferenceRangeCard.vue'
import TrendCard from '@/components/HealthDetail/TrendCard.vue'
import AiSuggestionCard from '@/components/HealthDetail/AiSuggestionCard.vue'

import { getArchiveById } from "@/api/health/archive";
import { getInfoByCheckupId, getListByLatest } from "@/api/health/rtcf";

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

// 原始数据
const rtcfData = ref({})

onMounted(() => {
  const stateMeta = route.query
  const checkupId = route.params.id
  const archiveId = atob(stateMeta.ARCHIVE)
  getArchiveInfo(archiveId)
  getRtcfInfo(checkupId)
  const query = {archiveId: archiveId}
  getRtcfListByLatest(query)
})

function getArchiveInfo(archiveId) {
  getArchiveById(archiveId).then((response) => {
    userInfo.value = response.data
  })
}

function getRtcfInfo(checkupId) {
  getInfoByCheckupId(checkupId).then((response) => {
    response.data.gender = userInfo.value.gender
    rtcfData.value = response.data
    console.log(rtcfData.value)
    checkTime.value = rtcfData.value.measuredAt
    aiEvaluation.value = rtcfData.value.aiSuggestion
  })
}

function getRtcfListByLatest(query) {
  getListByLatest(query).then((response) => {
    const rtcfList = response.rows
    chartData.labels = rtcfList.map(item => item.measuredAt)
    
    // 更新图表数据，选择几个重要指标展示
    chartData.datasets[0].data = rtcfList.map(item => item.weight)
    chartData.datasets[1].data = rtcfList.map(item => item.bodyFat)
    chartData.datasets[2].data = rtcfList.map(item => item.muscle)
    chartData.datasets[3].data = rtcfList.map(item => item.bmi)
  })
}

const referenceData = ref([
  {
    index: i18n.global.t('views.rtcf.referenceData.bmi.index'),
    low: '< 18.5',
    normal: '18.5-24.9',
    high: '> 24.9',
    description: i18n.global.t('views.rtcf.referenceData.bmi.description')
  },
  {
    index: i18n.global.t('views.rtcf.referenceData.bodyFatMale.index'),
    low: '< 10%',
    normal: '10%-20%',
    high: '> 20%',
    description: i18n.global.t('views.rtcf.referenceData.bodyFatMale.description')
  },
  {
    index: i18n.global.t('views.rtcf.referenceData.bodyFatFemale.index'),
    low: '< 20%',
    normal: '20%-30%',
    high: '> 30%',
    description: i18n.global.t('views.rtcf.referenceData.bodyFatFemale.description')
  },
  {
    index: i18n.global.t('views.rtcf.referenceData.muscle.index'),
    low: '< 32%',
    normal: '32%-45%',
    high: '> 45%',
    description: i18n.global.t('views.rtcf.referenceData.muscle.description')
  },
  {
    index: i18n.global.t('views.rtcf.referenceData.visceralFat.index'),
    low: '< 1',
    normal: '1-9',
    high: '> 9',
    description: i18n.global.t('views.rtcf.referenceData.visceralFat.description')
  }
])

const measurementAdvice = ref(i18n.global.t('views.rtcf.measurementAdvice'))

const aiEvaluation = ref('')
const suggestions = ref([
  i18n.global.t('views.rtcf.suggestions.diet'),
  i18n.global.t('views.rtcf.suggestions.exercise'),
  i18n.global.t('views.rtcf.suggestions.sleep'),
  i18n.global.t('views.rtcf.suggestions.weight'),
  i18n.global.t('views.rtcf.suggestions.regularCheckups')
])

const chartData = reactive({
  labels: [],
  datasets: [
    {
      label: i18n.global.t('views.rtcf.chartData.weight.label'),
      data: [],
      borderColor: '#FF6384'
    },
    {
      label: i18n.global.t('views.rtcf.chartData.bodyFat.label'),
      data: [],
      borderColor: '#36A2EB'
    },
    {
      label: i18n.global.t('views.rtcf.chartData.muscle.label'),
      data: [],
      borderColor: '#4BC0C0'
    },
    {
      label: i18n.global.t('views.rtcf.chartData.bmi.label'),
      data: [],
      borderColor: '#FF9F40'
    }
  ]
})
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
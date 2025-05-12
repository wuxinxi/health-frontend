<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <IndicatorCard
      :title="getString('views.bp.title')"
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

<script setup name="MedicalBpDetail">
import { onMounted, ref, reactive } from 'vue'
import BaseLayout from '@/components/HealthDetail/BaseLayout.vue'
import IndicatorCard from '@/components/HealthDetail/IndicatorCard.vue'
import ReferenceRangeCard from '@/components/HealthDetail/ReferenceRangeCard.vue'
import TrendCard from '@/components/HealthDetail/TrendCard.vue'
import AiSuggestionCard from '@/components/HealthDetail/AiSuggestionCard.vue'

import { getArchiveById } from "@/api/health/archive";
import { getBpByCheckupId, listBpByLatest } from "@/api/health/bp";

import { useRoute } from 'vue-router'
import { getString } from '@/language'
const route = useRoute()

// 用户信息数据
const userInfo = ref({
  avatar: 'https://placeholder.co/100',
  name: '',
  gender: -1,
  birthday: null,
  selfPhone: '',
  address: ''
})

const checkTime = ref('')

// 主要指标数据
const indicators = ref([
  { name: getString('views.bp.indicators.systolic'), value: 0, unit: 'mmHg', status: getString('views.bp.status.unknown') },
  { name: getString('views.bp.indicators.diastolic'), value: 0, unit: 'mmHg', status: getString('views.bp.status.unknown') },
  { name: getString('views.bp.indicators.heartRate'), value: 0, unit: getString('views.bp.units.bpm'), status: getString('views.bp.status.unknown') }
])

// 指标范围配置
const indicatorRanges = {
  [getString('views.bp.indicators.systolic')]: {
    normal: [90, 140]
  },
  [getString('views.bp.indicators.diastolic')]: {
    normal: [60, 90]
  },
  [getString('views.bp.indicators.heartRate')]: {
    normal: [60, 100]
  }
}

onMounted(() => {
  const stateMeta = route.query
  const checkupId = route.params.id
  const archiveId = atob(stateMeta.ARCHIVE)
  getArchiveInfo(archiveId)
  getBpInfo(checkupId)
  const query = {archiveId: archiveId}
  getBpListByLatest(query)
})

function getArchiveInfo(archiveId) {
  getArchiveById(archiveId).then((response) => {
    userInfo.value = response.data
  })
}

function getBpInfo(checkupId) {
  getBpByCheckupId(checkupId).then((response) => {
    const bpInfo = response.data
    checkTime.value = bpInfo.measuredAt
    aiEvaluation.value = bpInfo.aiSuggestion
    
    // 更新血压指标
    indicators.value[0].value = bpInfo.systolicPressure
    indicators.value[1].value = bpInfo.diastolicPressure
    indicators.value[2].value = bpInfo.heartRate
  })
}

function getBpListByLatest(query) {
  listBpByLatest(query).then((response) => {
    const bpList = response.rows
    chartData.labels = bpList.map(item => item.measuredAt)
    chartData.datasets[0].data = bpList.map(item => item.systolicPressure)
    chartData.datasets[1].data = bpList.map(item => item.diastolicPressure)
    chartData.datasets[2].data = bpList.map(item => item.heartRate)
  })
}

// 参考范围数据
const referenceData = ref([
  {
    index: getString('views.bp.indicators.systolic'),
    low: getString('views.bp.ranges.systolic.low'),
    normal: getString('views.bp.ranges.systolic.normal'),
    high: getString('views.bp.ranges.systolic.high'),
    description: getString('views.bp.descriptions.systolic')
  },
  {
    index: getString('views.bp.indicators.diastolic'),
    low: getString('views.bp.ranges.diastolic.low'),
    normal: getString('views.bp.ranges.diastolic.normal'),
    high: getString('views.bp.ranges.diastolic.high'),
    description: getString('views.bp.descriptions.diastolic')
  },
  {
    index: getString('views.bp.indicators.heartRate'),
    low: getString('views.bp.ranges.heartRate.low'),
    normal: getString('views.bp.ranges.heartRate.normal'),
    high: getString('views.bp.ranges.heartRate.high'),
    description: getString('views.bp.descriptions.heartRate')
  }
])

// 测量建议
const measurementAdvice = ref(getString('views.bp.measurementAdvice'))

// AI 建议
const aiEvaluation = ref('')
const suggestions = ref([
  getString('views.bp.suggestions.sleep'),
  getString('views.bp.suggestions.exercise'),
  getString('views.bp.suggestions.diet')
])

// 趋势图数据
const chartData = reactive({
  labels: [],
  datasets: [{
    label: getString('views.bp.indicators.systolic'),
    data: [],
    borderColor: '#FF6384'
  }, {
    label: getString('views.bp.indicators.diastolic'),
    data: [],
    borderColor: '#36A2EB'
  }, {
    label: getString('views.bp.indicators.heartRate'),
    data: [],
    borderColor: '#4BC0C0'
  }]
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
</style>
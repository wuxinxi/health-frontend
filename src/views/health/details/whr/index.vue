<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <IndicatorCard
      title="身体指标"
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
  { name: '腰围', value: 0, key: 'waistLine', unit: 'cm' },
  { name: '臀围', value: 0, key: 'hipLine', unit: 'cm' },
  { name: '腰臀比', value: 0, key: 'ratio', unit: '' }
])

// 指标范围配置
const indicatorRanges = {
  '腰围': { normal: [70, 85] },
  '臀围': { normal: [90, 100] },
  '腰臀比': { normal: [0.75, 0.85] },
  default: { normal: [0, 100] }
}

const referenceData = ref([
  {
    index: '腰围',
    low: '< 70',
    normal: '70-85',
    high: '> 85',
    description: '反映腹部脂肪堆积情况'
  },
  {
    index: '臀围',
    low: '< 90',
    normal: '90-100',
    high: '> 100',
    description: '反映臀部发育情况'
  },
  {
    index: '腰臀比',
    low: '< 0.75',
    normal: '0.75-0.85',
    high: '> 0.85',
    description: '反映身体脂肪分布情况'
  }
])

const measurementAdvice = ref('测量时请保持自然站立，测量位置准确，测量时不要屏住呼吸，保持正常呼吸状态。')

const aiEvaluation = ref('')
const suggestions = ref([
  '保持均衡饮食，控制总热量摄入',
  '进行适度的有氧运动和力量训练',
  '保持良好的作息习惯，避免久坐',
  '定期进行体测，关注身体变化'
])

const chartData = reactive({
  labels: [],
  datasets: [
    {
      label: '腰围',
      data: [],
      borderColor: '#FF6384'
    },
    {
      label: '臀围',
      data: [],
      borderColor: '#36A2EB'
    },
    {
      label: '腰臀比',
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
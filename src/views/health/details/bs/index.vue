<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <IndicatorCard
      title="血糖指标"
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
  { name: '血糖值', value: 0, key: 'bs', unit: 'mmol/L' }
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
    index: '空腹血糖',
    low: '< 3.9',
    normal: '3.9-6.1',
    high: '> 6.1',
    description: '空腹8小时后测量的血糖值'
  },
  {
    index: '餐后2小时血糖',
    low: '< 3.9',
    normal: '3.9-7.8',
    high: '> 7.8',
    description: '餐后2小时测量的血糖值'
  },
  {
    index: '随机血糖',
    low: '< 3.9',
    normal: '3.9-11.1',
    high: '> 11.1',
    description: '不考虑进餐时间的血糖值'
  }
])

const measurementAdvice = ref('建议空腹8小时后测量空腹血糖，或在餐后2小时测量餐后血糖。测量前应避免剧烈运动，保持正常作息。')

const aiEvaluation = ref('')
const suggestions = ref([
  '保持均衡饮食，控制碳水化合物摄入',
  '规律运动，每周至少进行3-4次有氧运动',
  '保持良好的作息习惯，避免熬夜',
  '定期监测血糖，发现异常及时就医',
  '控制体重，避免肥胖'
])

const chartData = reactive({
  labels: [],
  datasets: [
    {
      label: '血糖值',
      data: [],
      borderColor: '#FF6384'
    }
  ]
})

const indicatorRanges = {
  '血糖值': {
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
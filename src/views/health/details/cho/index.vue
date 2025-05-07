<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <IndicatorCard
      title="胆固醇指标"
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
  { name: '胆固醇', value: 0, key: 'cholesterol', unit: 'mmol/L' }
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
    index: '胆固醇',
    low: '< 3.1',
    normal: '3.1-5.7',
    high: '> 5.7',
    description: '反映血液中胆固醇的总量'
  }
])

const measurementAdvice = ref('建议空腹8-12小时后进行检测，避免剧烈运动，保持正常作息，检测前一天避免饮酒。')

const aiEvaluation = ref('')
const suggestions = ref([
  '保持均衡饮食，控制高脂肪食物的摄入',
  '规律运动，每周至少进行3-4次有氧运动',
  '保持良好的作息习惯，避免熬夜',
  '定期进行胆固醇检查，发现异常及时就医'
])

const chartData = reactive({
  labels: [],
  datasets: [
    {
      label: '胆固醇',
      data: [],
      borderColor: '#FF6384'
    }
  ]
})

const indicatorRanges = {
  '胆固醇': {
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
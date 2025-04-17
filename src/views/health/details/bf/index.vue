<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <IndicatorCard
      title="血脂指标"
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
  { name: '总胆固醇', value: 0, key: 'cholesterol', unit: 'mmol/L' },
  { name: 'HDL', value: 0, key: 'hdl', unit: 'mmol/L' },
  { name: 'LDL', value: 0, key: 'ldl', unit: 'mmol/L' },
  { name: '甘油三酯', value: 0, key: 'trig', unit: 'mmol/L' }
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
    index: '总胆固醇',
    low: '< 3.1',
    normal: '3.1-5.7',
    high: '> 5.7',
    description: '反映血液中胆固醇的总量'
  },
  {
    index: 'HDL',
    low: '< 1.0',
    normal: '1.0-2.0',
    high: '> 2.0',
    description: '高密度脂蛋白胆固醇，俗称"好胆固醇"'
  },
  {
    index: 'LDL',
    low: '< 0',
    normal: '0-3.4',
    high: '> 3.4',
    description: '低密度脂蛋白胆固醇，俗称"坏胆固醇"'
  },
  {
    index: '甘油三酯',
    low: '< 0.4',
    normal: '0.4-1.7',
    high: '> 1.7',
    description: '反映血液中脂肪的含量'
  }
])

const measurementAdvice = ref('建议空腹8-12小时后进行检测，避免剧烈运动，保持正常作息，检测前一天避免饮酒。')

const aiEvaluation = ref('')
const suggestions = ref([
  '保持均衡饮食，控制高脂肪食物的摄入',
  '规律运动，每周至少进行3-4次有氧运动',
  '保持良好的作息习惯，避免熬夜',
  '定期进行血脂检查，发现异常及时就医'
])

const chartData = reactive({
  labels: [],
  datasets: [
    {
      label: '总胆固醇',
      data: [],
      borderColor: '#FF6384'
    },
    {
      label: 'HDL',
      data: [],
      borderColor: '#36A2EB'
    },
    {
      label: 'LDL',
      data: [],
      borderColor: '#4BC0C0'
    },
    {
      label: '甘油三酯',
      data: [],
      borderColor: '#FF9F40'
    }
  ]
})
const indicatorRanges = {
  '总胆固醇': {
    normal: [3.1, 5.7]
  },
  'HDL': {
    normal: [1.0, 2.0]
  },
  'LDL': {
    normal: [0, 3.4]
  },
  '甘油三酯': {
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
<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <IndicatorCard
      title="血压指标"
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
  { name: '收缩压', value: 0, unit: 'mmHg', status: '未知' },
  { name: '舒张压', value: 0, unit: 'mmHg', status: '未知' },
  { name: '心率', value: 0, unit: '次/分', status: '未知' }
])

// 指标范围配置
const indicatorRanges = {
  '收缩压': {
    normal: [90, 140]
  },
  '舒张压': {
    normal: [60, 90]
  },
  '心率': {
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
    index: '收缩压',
    low: '< 90 mmHg',
    normal: '90-140 mmHg',
    high: '> 140 mmHg',
    description: '反映心脏收缩时对动脉血管壁的压力'
  },
  {
    index: '舒张压',
    low: '< 60 mmHg',
    normal: '60-90 mmHg',
    high: '> 90 mmHg',
    description: '反映心脏舒张时动脉血管内的压力'
  },
  {
    index: '心率',
    low: '< 60 次/分',
    normal: '60-100 次/分',
    high: '> 100 次/分',
    description: '反映心脏跳动的频率，每分钟心跳次数'
  }
])

// 测量建议
const measurementAdvice = ref('建议在安静休息5分钟后进行测量，测量时保持正确坐姿，避免测量前剧烈运动或情绪激动。')

// AI 建议
const aiEvaluation = ref('')
const suggestions = ref([
  '保持规律作息，每天保证7-8小时充足睡眠',
  '适度运动，建议每周进行3-4次有氧运动',
  '控制饮食，减少高盐、高脂食物的摄入'
])

// 趋势图数据
const chartData = reactive({
  labels: [],
  datasets: [{
    label: '收缩压',
    data: [],
    borderColor: '#FF6384'
  }, {
    label: '舒张压',
    data: [],
    borderColor: '#36A2EB'
  }, {
    label: '心率',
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
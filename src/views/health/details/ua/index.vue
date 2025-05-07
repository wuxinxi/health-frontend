<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <IndicatorCard
      title="尿酸指标"
      :indicators="indicators"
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

<script setup name="MedicalUaDetail">
import { onMounted, ref, reactive } from 'vue'
import BaseLayout from '@/components/HealthDetail/BaseLayout.vue'
import IndicatorCard from '@/components/HealthDetail/IndicatorCard.vue'
import ReferenceRangeCard from '@/components/HealthDetail/ReferenceRangeCard.vue'
import TrendCard from '@/components/HealthDetail/TrendCard.vue'
import AiSuggestionCard from '@/components/HealthDetail/AiSuggestionCard.vue'

import { getArchiveById } from "@/api/health/archive";
import { getUaByCheckupId, listUaByLatest } from "@/api/health/ua";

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
  { name: '尿酸', value: 0, unit: 'μmol/L', status: '未知' }
])

// 指标范围配置 - 男性和女性的尿酸正常值范围不同
const indicatorRanges = {
  '尿酸': {
    normal: [210, 420], // 男性范围，女性范围为[150, 360]
    gender: {
      male: [210, 420],
      female: [150, 360]
    }
  }
}

onMounted(() => {
  const stateMeta = route.query
  const checkupId = route.params.id
  const archiveId = atob(stateMeta.ARCHIVE)
  getArchiveInfo(archiveId)
  getUaInfo(checkupId)
  const query = {archiveId: archiveId}
  getUaListByLatest(query)
})

function getArchiveInfo(archiveId) {
  getArchiveById(archiveId).then((response) => {
    userInfo.value = response.data
    // 根据性别调整尿酸正常范围
    if (userInfo.value.gender === 0) { // 男性
      indicatorRanges['尿酸'].normal = indicatorRanges['尿酸'].gender.male
    } else if (userInfo.value.gender === 1) { // 女性
      indicatorRanges['尿酸'].normal = indicatorRanges['尿酸'].gender.female
    }
  })
}

function getUaInfo(checkupId) {
  getUaByCheckupId(checkupId).then((response) => {
    const uaInfo = response.data
    checkTime.value = uaInfo.measuredAt
    aiEvaluation.value = uaInfo.aiSuggestion
    
    // 更新尿酸指标
    indicators.value[0].value = uaInfo.ua
  })
}

function getUaListByLatest(query) {
  listUaByLatest(query).then((response) => {
    const uaList = response.rows
    chartData.labels = uaList.map(item => item.measuredAt)
    chartData.datasets[0].data = uaList.map(item => item.ua)
  })
}

// 参考范围数据
const referenceData = ref([
  {
    index: '尿酸(男性)',
    low: '< 210 μmol/L',
    normal: '210-420 μmol/L',
    high: '> 420 μmol/L',
    description: '反映体内嘌呤代谢产物的水平，是痛风和肾结石的重要指标'
  },
  {
    index: '尿酸(女性)',
    low: '< 150 μmol/L',
    normal: '150-360 μmol/L',
    high: '> 360 μmol/L',
    description: '反映体内嘌呤代谢产物的水平，是痛风和肾结石的重要指标'
  }
])

// 测量建议
const measurementAdvice = ref('建议空腹测量，避免测量前大量进食高嘌呤食物（如动物内脏、海鲜等）。测量前24小时内避免剧烈运动和饮酒。')

// AI 建议
const aiEvaluation = ref('')
const suggestions = ref([
  '控制高嘌呤食物摄入，如动物内脏、海鲜、啤酒等',
  '保持充足的水分摄入，每天至少2000ml水',
  '适度运动，控制体重',
  '减少酒精摄入，特别是啤酒'
])

// 趋势图数据
const chartData = reactive({
  labels: [],
  datasets: [{
    label: '尿酸',
    data: [],
    borderColor: '#FF6384'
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
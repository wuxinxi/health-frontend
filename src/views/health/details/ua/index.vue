<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <IndicatorCard
      :title="getString('views.ua.title')"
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
import { getString } from '@/language'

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
  { name: getString('views.ua.indicators.ua'), value: 0, unit: 'μmol/L', status: getString('common.unknown') }
])

// 指标范围配置 - 男性和女性的尿酸正常值范围不同
const indicatorRanges = {
  [getString('views.ua.indicators.ua')]: {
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
    index: getString('views.ua.referenceData.male.index'),
    low: getString('views.ua.referenceData.male.low'),
    normal: getString('views.ua.referenceData.male.normal'),
    high: getString('views.ua.referenceData.male.high'),
    description: getString('views.ua.referenceData.description')
  },
  {
    index: getString('views.ua.referenceData.female.index'),
    low: getString('views.ua.referenceData.female.low'),
    normal: getString('views.ua.referenceData.female.normal'),
    high: getString('views.ua.referenceData.female.high'),
    description: getString('views.ua.referenceData.description')
  }
])

// 测量建议
const measurementAdvice = ref(getString('views.ua.measurementAdvice'))

// AI 建议
const aiEvaluation = ref('')
const suggestions = ref([
  getString('views.ua.suggestions.diet'),
  getString('views.ua.suggestions.water'),
  getString('views.ua.suggestions.exercise'),
  getString('views.ua.suggestions.alcohol')
])

// 趋势图数据
const chartData = reactive({
  labels: [],
  datasets: [{
    label: getString('views.ua.indicators.ua'),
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
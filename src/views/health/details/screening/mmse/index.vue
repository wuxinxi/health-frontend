<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <IndicatorCard :title="$t('views.ad8.score')" :indicators="indicators" :ranges="indicatorRanges"
      :labels="indicatorLabels" :col-span="8" />
  
    <TrendCard :chart-data="chartData" />
    
    <AiSuggestionCard :evaluation="aiEvaluation" :suggestions="suggestions" />
  </BaseLayout>
</template>

<script setup name="MedicalTcmDetail">
import TrendCard from '@/components/HealthDetail/TrendCard.vue'
import AiSuggestionCard from '@/components/HealthDetail/AiSuggestionCard.vue'
import BaseLayout from '@/components/HealthDetail/BaseLayout.vue'
import IndicatorCard from '@/components/HealthDetail/IndicatorCard.vue'

import { getArchiveById } from "@/api/health/archive"
import { getInfoByCheckupId, getListByLatest } from "@/api/health/mmse"

import i18n from '@/language'
import { useRoute } from 'vue-router'
const route = useRoute()

// 用户信息数据
const userInfo = ref({
  avatar: '',
  name: '',
  gender: -1,
  birthday: null,
  selfPhone: '',
  address: ''
})

const checkTime = ref('')

// 主要指标数据
const indicators = ref([
  { name: i18n.global.t('views.mmse.correctedScore'), value: '', unit: '', status: i18n.global.t('views.bp.status.unknown') },
])

const chartData = reactive({
  labels: [],
  datasets: [{
    label: i18n.global.t('views.ad8.score'),
    data: [],
    borderColor: '#FF6384'
  }]
});

const indicatorLabels = {
  normal: "正常",
  low: "轻度异常",
  high: "中度及以上",
}

// 指标范围配置
const indicatorRanges = {
  [i18n.global.t('views.mmse.correctedScore')]: {
    normal: [0, 1]
  }
}

onMounted(() => {
  const stateMeta = route.query
  const checkupId = route.params.id
  const archiveId = atob(stateMeta.ARCHIVE)
  getArchiveInfo(archiveId)
  getAd8Info(checkupId)
  const query = {archiveId: archiveId}
  getAd8ListByLatest(query)
})

function getArchiveInfo(archiveId) {
  getArchiveById(archiveId).then((response) => {
    userInfo.value = response.data
  })
}

function getAd8Info(checkupId) {
  getInfoByCheckupId(checkupId).then((response) => {
    const mmseInfo = response.data
    checkTime.value = mmseInfo.measuredAt
    aiEvaluation.value = mmseInfo.aiSuggestion
    // 复筛结果
     const result = mmseInfo.resultValue
     
    indicators.value[0].value = mmseInfo.correctedScore

  })
}

function getAd8ListByLatest(query) {
  getListByLatest(query).then((response) => {
     chartData.labels = response.rows.map(item => item.measuredAt)
     chartData.datasets[0].data = response.rows.map(item => item.correctedScore)
  })
}

// AI 建议
const aiEvaluation = ref('')
const suggestions = ref('')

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
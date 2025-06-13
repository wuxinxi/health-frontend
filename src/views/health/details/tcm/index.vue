<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <IndicatorCard
      :title="$t('views.tcmCi.title')"
      :indicators="indicators"
      :ranges="indicatorRanges"
      :labels="indicatorLabels"
      :col-span="8" />
  
    <TrendCard :chart-data="chartData" />
    
    <AiSuggestionCard
      :evaluation="aiEvaluation"
      :suggestions="suggestions" />
  </BaseLayout>
</template>

<script setup name="MedicalTcmDetail">
import { onMounted, ref, reactive } from 'vue'
import BaseLayout from '@/components/HealthDetail/BaseLayout.vue'
import IndicatorCard from '@/components/HealthDetail/IndicatorCard.vue'
import TrendCard from '@/components/HealthDetail/TrendCard.vue'
import AiSuggestionCard from '@/components/HealthDetail/AiSuggestionCard.vue'

import { getArchiveById } from "@/api/health/archive";
import { getInfoByCheckupId, getListByLatest } from "@/api/health/tcm_ci";

import { useRoute } from 'vue-router'
import i18n from '@/language'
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
  { name: i18n.global.t('views.tcmCi.type'), value: '', unit: '', status: i18n.global.t('views.bp.status.unknown') },
  { name: i18n.global.t('views.tcmCi.score'), value: '', unit: '', status: i18n.global.t('views.bp.status.unknown') }
])

const indicatorLabels = {
  positive: "正常",
  negative: "需关注"
}

// 指标范围配置
const indicatorRanges = {
  [i18n.global.t('views.tcmCi.type')]: {
    normal: '平和质'
  },
  [i18n.global.t('views.tcmCi.score')]: {
    normal: ['0-100'] 
  }
}

onMounted(() => {
  const stateMeta = route.query
  const checkupId = route.params.id
  const archiveId = atob(stateMeta.ARCHIVE)
  getArchiveInfo(archiveId)
  getTcmInfo(checkupId)
  const query = {archiveId: archiveId}
  getTcmListByLatest(query)
})

function getArchiveInfo(archiveId) {
  getArchiveById(archiveId).then((response) => {
    userInfo.value = response.data
  })
}

function getTcmInfo(checkupId) {
  getInfoByCheckupId(checkupId).then((response) => {
    const tcmInfo = response.data
    checkTime.value = tcmInfo.measuredAt
    aiEvaluation.value = tcmInfo.aiSuggestion
    
    // 更新体质指标
    indicators.value[0].value = tcmInfo.result
    indicators.value[1].value = tcmInfo.score
  })
}

function getTcmListByLatest(query) {
  getListByLatest(query).then((response) => {
    const tcmList = response.rows
    chartData.labels = tcmList.map(item => item.measuredAt)
    chartData.datasets[0].data = tcmList.map(item => item.score)
  })
}

// AI 建议
const aiEvaluation = ref('')
const suggestions = ref([])

// 趋势图数据
const chartData = reactive({
  labels: [],
  datasets: [{
    label: i18n.global.t('views.tcmCi.score'),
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
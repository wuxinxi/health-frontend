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
import { useHealthContext } from '@/composables/useHealthContext'
import { CHECK_TYPE } from '@/constants/check_type_constants'

import { getArchiveById } from "@/api/health/archive"
import { getInfoByCheckupId, getListByLatest } from "@/api/health/ad8"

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
  { name: i18n.global.t('views.ad8.score'), value: '', unit: '', status: i18n.global.t('views.bp.status.unknown') }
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
  normal: i18n.global.t('common.normal'),
  low: i18n.global.t('views.ad8.attention'),
  high: i18n.global.t('views.ad8.attention'),
}

// 指标范围配置
const indicatorRanges = {
  [i18n.global.t('views.ad8.score')]: {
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
    const ad8Info = response.data
    checkTime.value = ad8Info.measuredAt
    aiEvaluation.value = ad8Info.aiSuggestion
    
    indicators.value[0].value = ad8Info.ad8Score
  })
}

function getAd8ListByLatest(query) {
  getListByLatest(query).then((response) => {
     chartData.labels = response.rows.map(item => item.measuredAt)
     chartData.datasets[0].data = response.rows.map(item => item.ad8Score)
  })
}

// AI 建议
const aiEvaluation = ref('')
const suggestions = ref('')

// 注册 AI 上下文
useHealthContext(computed(() => {
  if (!userInfo.value.id || indicators.value[0].value === '') return null
  return {
    type: CHECK_TYPE.AD8_SCREENING,
    typeName: i18n.global.t('route.ad8'),
    residentId: userInfo.value.id,
    residentName: userInfo.value.name,
    checkTime: checkTime.value,
    data: indicators.value.map(item => ({ name: item.name, value: item.value, unit: item.unit }))
  }
}))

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

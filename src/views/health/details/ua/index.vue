<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <IndicatorCard
      :title="$t('views.ua.title')"
      :indicators="indicators"
      :ranges="uaIndicatorRanges"
      :col-span="12" />
    
    <ReferenceRangeCard
      :reference-data="uaReferenceData"
      :measurement-advice="measurementAdvice" />
    
    <TrendCard :chart-data="chartData" />
    
    <AiSuggestionCard
      :evaluation="aiEvaluation"
      :suggestions="suggestions" />
  </BaseLayout>
</template>

<script setup name="MedicalUaDetail">
import { onMounted, reactive, ref, computed } from 'vue'
import { CHECK_TYPE } from '@/constants/check_type_constants'
import { useHealthContext } from '@/composables/useHealthContext'
import AiSuggestionCard from '@/components/HealthDetail/AiSuggestionCard.vue'
import BaseLayout from '@/components/HealthDetail/BaseLayout.vue'
import IndicatorCard from '@/components/HealthDetail/IndicatorCard.vue'
import ReferenceRangeCard from '@/components/HealthDetail/ReferenceRangeCard.vue'
import TrendCard from '@/components/HealthDetail/TrendCard.vue'
import { uaIndicatorRanges, uaReferenceData } from '@/config/indicatorRanges'
import i18n from '@/language'

import { getArchiveById } from "@/api/health/archive"
import { getUaByCheckupId, listUaByLatest } from "@/api/health/ua"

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
  { name: i18n.global.t('views.ua.indicators.ua'), value: 0, unit: 'μmol/L', status: i18n.global.t('common.unknown') }
])
 
 // 注册 AI 上下文
 useHealthContext(computed(() => {
   if (!userInfo.value.id || indicators.value[0].value === 0) return null
   return {
     type: CHECK_TYPE.UA,
     typeName: i18n.global.t('views.ua.title'),
     residentId: userInfo.value.id,
     residentName: userInfo.value.name,
     checkTime: checkTime.value,
     data: indicators.value.map(item => ({ name: item.name, value: item.value, unit: item.unit }))
   }
 }))

// 指标范围配置 - 男性和女性的尿酸正常值范围不同
const indicatorRanges = {
  [i18n.global.t('views.ua.indicators.ua')]: {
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
      uaIndicatorRanges[i18n.global.t('views.ua.indicators.ua')].normal = uaIndicatorRanges[i18n.global.t('views.ua.indicators.ua')].gender.male
    } else if (userInfo.value.gender === 1) { // 女性
      uaIndicatorRanges[i18n.global.t('views.ua.indicators.ua')].normal = uaIndicatorRanges[i18n.global.t('views.ua.indicators.ua')].gender.female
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

// 测量建议
const measurementAdvice = ref(i18n.global.t('views.ua.measurementAdvice'))

// AI 建议
const aiEvaluation = ref('')
const suggestions = ref([
  i18n.global.t('views.ua.suggestions.diet'),
  i18n.global.t('views.ua.suggestions.water'),
  i18n.global.t('views.ua.suggestions.exercise'),
  i18n.global.t('views.ua.suggestions.alcohol')
])

// 趋势图数据
const chartData = reactive({
  labels: [],
  datasets: [{
    label: i18n.global.t('views.ua.indicators.ua'),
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
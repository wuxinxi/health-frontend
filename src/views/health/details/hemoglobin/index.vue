<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <IndicatorCard
      :title="$t('views.hemoglobin.title')"
      :indicators="indicators"
      :ranges="hemoglobinIndicatorRanges"
      :col-span="12" />
    
    <ReferenceRangeCard
      :reference-data="hemoglobinReferenceData"
      :measurement-advice="$t('views.hemoglobin.measurementAdvice')" />
    
    <TrendCard :chart-data="chartData" default-type="bar"/>
    
    <AiSuggestionCard
      :evaluation="aiEvaluation"
      :suggestions="suggestions" />
  </BaseLayout>
</template>

<script setup name="MedicalHemoglobinDetail">
import { onMounted, ref, reactive } from 'vue'
import i18n from '@/language';
import BaseLayout from '@/components/HealthDetail/BaseLayout.vue'
import IndicatorCard from '@/components/HealthDetail/IndicatorCard.vue'
import ReferenceRangeCard from '@/components/HealthDetail/ReferenceRangeCard.vue'
import TrendCard from '@/components/HealthDetail/TrendCard.vue'
import AiSuggestionCard from '@/components/HealthDetail/AiSuggestionCard.vue'
import { hemoglobinIndicatorRanges, hemoglobinReferenceData } from '@/config/indicatorRanges'

import { getArchiveById } from "@/api/health/archive";
import { getHemoglobinByCheckupId, listHemoglobinByLatest } from "@/api/health/hemoglobin";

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
  { name: i18n.global.t('views.hemoglobin.indicators.hb'), value: 0, unit: 'g/L', status: i18n.global.t('common.unknown') },
  { name: i18n.global.t('views.hemoglobin.indicators.hct'), value: 0, unit: '%', status: i18n.global.t('common.unknown') }
])

// 指标范围配置 - 男性和女性的血红蛋白正常值范围不同
const indicatorRanges = {
  [i18n.global.t('views.hemoglobin.indicators.hb')]: {
    normal: [130, 175], // 男性范围，女性范围为[115, 150]
    gender: {
      male: [130, 175],
      female: [115, 150]
    }
  },
  [i18n.global.t('views.hemoglobin.indicators.hct')]: {
    normal: [40, 50], // 男性范围，女性范围为[35, 45]
    gender: {
      male: [40, 50],
      female: [35, 45]
    }
  }
}

onMounted(() => {
  const stateMeta = route.query
  const checkupId = route.params.id
  const archiveId = atob(stateMeta.ARCHIVE)
  getArchiveInfo(archiveId)
  getHemoglobinInfo(checkupId)
  const query = {archiveId: archiveId}
  getHemoglobinListByLatest(query)
})

function getArchiveInfo(archiveId) {
  getArchiveById(archiveId).then((response) => {
    userInfo.value = response.data
    // 根据性别调整血红蛋白正常范围
    if (userInfo.value.gender === 0) { // 男性
      indicatorRanges[i18n.global.t('views.hemoglobin.indicators.hb')].normal = indicatorRanges[i18n.global.t('views.hemoglobin.indicators.hb')].gender.male
      indicatorRanges[i18n.global.t('views.hemoglobin.indicators.hct')].normal = indicatorRanges[i18n.global.t('views.hemoglobin.indicators.hct')].gender.male
    } else if (userInfo.value.gender === 1) { // 女性
      indicatorRanges[i18n.global.t('views.hemoglobin.indicators.hb')].normal = indicatorRanges[i18n.global.t('views.hemoglobin.indicators.hb')].gender.female
      indicatorRanges[i18n.global.t('views.hemoglobin.indicators.hct')].normal = indicatorRanges[i18n.global.t('views.hemoglobin.indicators.hct')].gender.female
    }
  })
}

function getHemoglobinInfo(checkupId) {
  getHemoglobinByCheckupId(checkupId).then((response) => {
    const hemoglobinInfo = response.data
    checkTime.value = hemoglobinInfo.measuredAt
    aiEvaluation.value = hemoglobinInfo.aiSuggestion
    
    // 更新血红蛋白指标
    indicators.value[0].value = hemoglobinInfo.hb
    indicators.value[1].value = hemoglobinInfo.hct
  })
}

function getHemoglobinListByLatest(query) {
  listHemoglobinByLatest(query).then((response) => {
    const hemoglobinList = response.rows
    chartData.labels = hemoglobinList.map(item => item.measuredAt)
    chartData.datasets[0].data = hemoglobinList.map(item => item.hb)
    chartData.datasets[1].data = hemoglobinList.map(item => item.hct)
  })
}

// 参考范围数据
const referenceData = ref([
  {
    index: i18n.global.t('views.hemoglobin.referenceData.male.hb.index'),
    low: '< 130 g/L',
    normal: '130-175 g/L',
    high: '> 175 g/L',
    description: i18n.global.t('views.hemoglobin.referenceData.male.hb.description')
  },
  {
    index: i18n.global.t('views.hemoglobin.referenceData.female.hb.index'),
    low: '< 115 g/L',
    normal: '115-150 g/L',
    high: '> 150 g/L',
    description: i18n.global.t('views.hemoglobin.referenceData.female.hb.description')
  },
  {
    index: i18n.global.t('views.hemoglobin.referenceData.male.hct.index'),
    low: '< 40%',
    normal: '40-50%',
    high: '> 50%',
    description: i18n.global.t('views.hemoglobin.referenceData.male.hct.description')
  },
  {
    index: i18n.global.t('views.hemoglobin.referenceData.female.hct.index'),
    low: '< 35%',
    normal: '35-45%',
    high: '> 45%',
    description: i18n.global.t('views.hemoglobin.referenceData.female.hct.description')
  }
])

// 测量建议
const measurementAdvice = ref(i18n.global.t('views.hemoglobin.measurementAdvice'))

// AI 建议
const aiEvaluation = ref('')
const suggestions = ref([
  i18n.global.t('views.hemoglobin.suggestions.diet'),
  i18n.global.t('views.hemoglobin.suggestions.medications'),
  i18n.global.t('views.hemoglobin.suggestions.regularCheckups'),
  i18n.global.t('views.hemoglobin.suggestions.symptoms')
])

// 趋势图数据
const chartData = reactive({
  labels: [],
  datasets: [
    {
      label: i18n.global.t('views.hemoglobin.chartData.hb.label'),
      data: [],
      borderColor: '#FF6384'
    },
    {
      label: i18n.global.t('views.hemoglobin.chartData.hct.label'),
      data: [],
      borderColor: '#36A2EB'
    }
  ]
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
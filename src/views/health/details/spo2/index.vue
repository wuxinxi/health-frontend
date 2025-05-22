<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <IndicatorCard
      :title="$t('views.spo2.title')"
      :indicators="spo2Indicators"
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

<script setup name="MedicalSpoDetail">
import { onMounted, ref, reactive } from 'vue'
import BaseLayout from '@/components/HealthDetail/BaseLayout.vue'
import IndicatorCard from '@/components/HealthDetail/IndicatorCard.vue'
import ReferenceRangeCard from '@/components/HealthDetail/ReferenceRangeCard.vue'
import TrendCard from '@/components/HealthDetail/TrendCard.vue'
import AiSuggestionCard from '@/components/HealthDetail/AiSuggestionCard.vue'

import { getArchiveById } from "@/api/health/archive";
import { getInfoByCheckupId, getListByLatest } from "@/api/health/spo2";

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

// 血氧指标
import i18n from '@/language';
const spo2Indicators = ref([
  { name: i18n.global.t('views.spo2.indicators.bloodOxygenSaturation'), value: 0, key: 'bloodOxygenSaturation', unit: '%' },
  { name: i18n.global.t('views.spo2.indicators.heartRate'), value: 0, key: 'heartRate', unit: 'bpm' }
]);

// 指标范围配置
const indicatorRanges = {
  [i18n.global.t('views.spo2.indicators.bloodOxygenSaturation')]: {
    normal: [95, 100]
  },
  [i18n.global.t('views.spo2.indicators.heartRate')]: {
    normal: [60, 100]
  }
};

const referenceData = ref([
  {
    index: i18n.global.t('views.spo2.indicators.bloodOxygenSaturation'),
    low: '< 95%',
    normal: '95-100%',
    high: '-',
    description: i18n.global.t('views.spo2.descriptions.bloodOxygenSaturation')
  },
  {
    index: i18n.global.t('views.spo2.indicators.heartRate'),
    low: '< 60',
    normal: '60-100',
    high: '> 100',
    description: i18n.global.t('views.spo2.descriptions.heartRate')
  }
]);

const measurementAdvice = ref(i18n.global.t('views.spo2.measurementAdvice'));

const aiEvaluation = ref('')
const suggestions = ref([
  i18n.global.t('views.spo2.suggestions.sleep'),
  i18n.global.t('views.spo2.suggestions.exercise'),
  i18n.global.t('views.spo2.suggestions.lifestyle'),
  i18n.global.t('views.spo2.suggestions.checkup')
])

const chartData = reactive({
  labels: [],
  datasets: [
    {
      label: i18n.global.t('views.spo2.indicators.bloodOxygenSaturation'),
      data: [],
      borderColor: '#FF6384'
    },
    {
      label: i18n.global.t('views.spo2.indicators.heartRate'),
      data: [],
      borderColor: '#36A2EB'
    }
  ]
});

onMounted(() => {
  const stateMeta = route.query
  const checkupId = route.params.id
  const archiveId = atob(stateMeta.ARCHIVE)
  getArchiveInfo(archiveId)
  getSpo2Info(checkupId)
  const query = {archiveId: archiveId}
  getSpo2ListByLatest(query)
})

function getArchiveInfo(archiveId) {
  getArchiveById(archiveId).then((response) => {
    userInfo.value = response.data
  })
}

function getSpo2Info(checkupId) {
  getInfoByCheckupId(checkupId).then((response) => {
    const spo2Info = response.data
    checkTime.value = spo2Info.measuredAt
    aiEvaluation.value = spo2Info.aiSuggestion
    
    // 更新血氧指标
    spo2Indicators.value.forEach(indicator => {
      indicator.value = spo2Info[indicator.key]
    })
  })
}

function getSpo2ListByLatest(query) {
  getListByLatest(query).then((response) => {
    const spo2List = response.rows
    chartData.labels = spo2List.map(item => item.measuredAt)
    // 更新两个指标的历史数据
    chartData.datasets[0].data = spo2List.map(item => item.bloodOxygenSaturation)
    chartData.datasets[1].data = spo2List.map(item => item.heartRate)
  })
}
</script>
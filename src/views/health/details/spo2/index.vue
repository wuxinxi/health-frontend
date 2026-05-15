<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <IndicatorCard
      :title="$t('views.spo2.title')"
      :indicators="spo2Indicators"
      :ranges="spo2IndicatorRanges"
      :col-span="12" />
    
    <ReferenceRangeCard
      :reference-data="spo2ReferenceData"
      :measurement-advice="measurementAdvice" />
    
    <TrendCard :chart-data="chartData" />
    
    <AiSuggestionCard
      :evaluation="aiEvaluation"
      :suggestions="suggestions" />
  </BaseLayout>
</template>

<script setup name="MedicalSpoDetail">
import { onMounted, ref, reactive, computed } from 'vue'
import { CHECK_TYPE } from '@/constants/check_type_constants'
import { useHealthContext } from '@/composables/useHealthContext'
import BaseLayout from '@/components/HealthDetail/BaseLayout.vue'
import IndicatorCard from '@/components/HealthDetail/IndicatorCard.vue'
import ReferenceRangeCard from '@/components/HealthDetail/ReferenceRangeCard.vue'
import TrendCard from '@/components/HealthDetail/TrendCard.vue'
import AiSuggestionCard from '@/components/HealthDetail/AiSuggestionCard.vue'
import { getArchiveById } from "@/api/health/archive";
import { getInfoByCheckupId, getListByLatest } from "@/api/health/spo2";
import { spo2IndicatorRanges, spo2ReferenceData } from "@/config/indicatorRanges";
import { useRoute } from 'vue-router'
import i18n from '@/language';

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
const spo2Indicators = ref([
  { name: i18n.global.t('views.spo2.indicators.bloodOxygenSaturation'), value: 0, key: 'bloodOxygenSaturation', unit: '%' },
  { name: i18n.global.t('views.spo2.indicators.heartRate'), value: 0, key: 'heartRate', unit: 'bpm' }
]);

// 注册 AI 上下文
useHealthContext(computed(() => {
  if (!userInfo.value.id || spo2Indicators.value[0].value === 0) return null
  return {
    type: CHECK_TYPE.BO,
    typeName: i18n.global.t('views.spo2.title'),
    residentId: userInfo.value.id,
    residentName: userInfo.value.name,
    checkTime: checkTime.value,
    data: spo2Indicators.value.map(item => ({ name: item.name, value: item.value, unit: item.unit }))
  }
}))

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
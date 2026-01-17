<template>
  <HistoryDetailViewer v-if="userDefault" :descriptionItems="descriptionItems" :itemColumns="2" :latestData="latestData"
    :aiSuggestion="latestData.aiSuggestion" aiSuggestionMaxHeight="140px" :chartData="chartData" chart-type="bar" />

  <ReportElement v-else :chart-data="chartData" :descriptionItems="descriptionItems" :latestData="latestData"
    chartType="bar" title="肺功能检查">
    <ReferenceRangeCard :measurement-advice="measurementAdvice"
      :range-width="240" />
  </ReportElement>
</template>

<script setup>
import HistoryDetailViewer from '@/components/HealthDetail/HistoryDetailViewer.vue';
import ReferenceRangeCard from '@/components/HealthDetail/ReferenceRangeCard.vue';
import i18n from '@/language';
import ReportElement from '@/views/health/report2/components/ReportElement.vue';

const measurementAdvice = ref(i18n.global.t('views.lung.measurementAdvice'))

const props = defineProps({
  data: {
    type: Object,
    default: () => ({}),
  },
  userDefault: {
    type: Boolean,
    default: true
  },
});

const latestData = computed(() => {
  return props.data[props.data.length - 1] || {};
});

const descriptionItems = computed(() => [
  { label: i18n.global.t('common.checkupTime'), value: latestData.value.measuredAt },
  { label: i18n.global.t('views.scl90.result'), value: getResultLabel(latestData.value.resultLevel), status: getResultStatus(latestData.value.resultLevel) },
  { label: "FVC", value: `${latestData.value.fvc || ''} L`, status: getLungStatus(latestData.value.fvc || '', latestData.value.fvcPreVal || '') },
  { label: "PEF", value: `${latestData.value.pef || ''} L/s`, status: getLungStatus(latestData.value.pef || '', latestData.value.pefPreVal || '') },
  { label: "FEV1", value: `${latestData.value.fev1 || ''} L`, status: getLungStatus(latestData.value.fev1 || '', latestData.value.fev1PreVal || '') },
  { label: "FEV1%", value: `${latestData.value.fev1p || ''} %`, status: getLungStatus(latestData.value.fev1p || '', latestData.value.fev1pPreVal || '') },
  { label: "FEV0.5", value: `${latestData.value.fev05 || ''} L`},
  { label: "FEF25", value: `${latestData.value.fef25 || ''} L/s`},
  { label: "FEF75", value: `${latestData.value.fef75 || ''} L/s`},
  { label: "FEF2575", value: `${latestData.value.fef275 || ''} L/s`, status: getLungStatus(latestData.value.fef275 || '', latestData.value.fef275PreVal || '') },
]);

const getResultLabel = (level) => {
  // 结果等级：1 正常；2 轻度；3 中度；4 严重
  const map = {
    1: i18n.global.t('common.normal'),
    2: i18n.global.t('views.lung.lightly'),
    3: i18n.global.t('views.lung.moderate'),
    4: i18n.global.t('views.lung.severe')
  }
  return map[level] || i18n.global.t('dicts.未知')
}

const getResultStatus = (level) => {
  // 结果等级：1 正常；2 轻度；3 中度；4 严重
  if (level === 1) return 0
  return -2
}

const getLungStatus = (value, preValue) => {
  if (value > preValue) return 1
  if (value < preValue) return -1
  return 0
}

const chartData = reactive({
  labels: [],
  datasets: [{
    label: "FEV1(一秒量)",
    data: [],
    borderColor: '#FF6384'
  }]
})

onMounted(() => {
  const list = props.data || [];
  chartData.labels = list.map(item => item.measuredAt)
  chartData.datasets[0].data = list.map(item => item.fev1)
});

</script>
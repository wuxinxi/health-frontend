<template>
  <HistoryDetailViewer v-if="userDefault" :descriptionItems="descriptionItems" :latestData="latestData"
    :aiSuggestion="latestData.aiSuggestion" aiSuggestionMaxHeight="100px" :chartData="chartData" chart-type="bar" />

  <ReportElement v-else :chart-data="chartData" :descriptionItems="descriptionItems" :latestData="latestData"
    chartType="line" title="人体成分检查">
    <ReferenceRangeCard :reference-data="rtcfReferenceData" :measurement-advice="measurementAdvice"
      :range-width="330" />
  </ReportElement>
</template>

<script setup>
import HistoryDetailViewer from '@/components/HealthDetail/HistoryDetailViewer.vue';
import ReferenceRangeCard from '@/components/HealthDetail/ReferenceRangeCard.vue';
import { rtcfReferenceData } from '@/config/indicatorRanges';
import i18n from '@/language';
import { getBmiStatus, getBodyFatStatus, getVisfatStatus } from '@/utils/checkups';
import ReportElement from '@/views/health/report2/components/ReportElement.vue';

const measurementAdvice = ref(i18n.global.t('views.rtcf.measurementAdvice'))

const props = defineProps({
  data: {
    type: Object,
    default: () => ({}),
  },
  userDefault: {
    type: Boolean,
    default: true
  },
  gender: {
    type: String,
    default: 'male'
  },
});

const latestData = computed(() => {
  return props.data[props.data.length - 1] || {};
});

const descriptionItems = computed(() => [
  { label: i18n.global.t('common.checkupTime'), value: latestData.value.measuredAt },
  { label: i18n.global.t('views.rtcf.chartData.weight.label'), value: `${latestData.value.weight}` },
  { label: i18n.global.t('views.rtcf.bodyDetail.height'), value: `${latestData.value.height}` },
  { label: i18n.global.t('views.rtcf.bodyDetail.visceralFatLevel'), value: `${latestData.value.visfat}`, status: getVisfatStatus(latestData.value.visfat) },
  { label: i18n.global.t('views.rtcf.chartData.bmi.label'), value: `${latestData.value.bmi}`, status: getBmiStatus(latestData.value.bmi) },
  { label: i18n.global.t('views.rtcf.chartData.bodyFat.label'), value: `${latestData.value.bodyFat}`, unit: '%', status: getBodyFatStatus(latestData.value.bodyFat, props.gender) },
  { label: i18n.global.t('views.rtcf.bodyDetail.muscleRate'), value: `${latestData.value.muscleRate}`, unit: '%' },
  { label: i18n.global.t('views.rtcf.bodyDetail.boneMass'), value: `${latestData.value.bone}`, unit: 'kg' },
  { label: i18n.global.t('views.rtcf.bodyDetail.waterContent'), value: `${latestData.value.water}`, unit: '%' },
]);

const chartData = reactive({
  labels: [],
  datasets: [
    {
      label: i18n.global.t('views.rtcf.chartData.weight.label'),
      data: [],
      borderColor: '#FF6384'
    },
    {
      label: i18n.global.t('views.rtcf.chartData.bodyFat.label'),
      data: [],
      borderColor: '#36A2EB'
    },
    {
      label: i18n.global.t('views.rtcf.chartData.muscle.label'),
      data: [],
      borderColor: '#4BC0C0'
    },
    {
      label: i18n.global.t('views.rtcf.chartData.bmi.label'),
      data: [],
      borderColor: '#FF9F40'
    }
  ]
})

onMounted(() => {
  const rtcfList = props.data || [];
  chartData.labels = rtcfList.map(item => item.measuredAt)

  // 更新图表数据，选择几个重要指标展示
  chartData.datasets[0].data = rtcfList.map(item => item.weight)
  chartData.datasets[1].data = rtcfList.map(item => item.bodyFat)
  chartData.datasets[2].data = rtcfList.map(item => item.muscle)
  chartData.datasets[3].data = rtcfList.map(item => item.bmi)
});

</script>
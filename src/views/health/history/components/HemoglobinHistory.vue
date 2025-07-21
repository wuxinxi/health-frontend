<template>
  <HistoryDetailViewer v-if="userDefault" :descriptionItems="descriptionItems" :latestData="latestData"
    :aiSuggestion="latestData.aiSuggestion" aiSuggestionMaxHeight="210px" :chartData="chartData" chart-type="bar" />

  <ReportElement v-else :chart-data="chartData" :descriptionItems="descriptionItems" :latestData="latestData"
    chartType="line" title="血红蛋白检查">
    <ReferenceRangeCard :reference-data="hemoglobinReferenceData" :measurement-advice="measurementAdvice"
      :range-width="270" />
  </ReportElement>
</template>

<script setup>
import HistoryDetailViewer from '@/components/HealthDetail/HistoryDetailViewer.vue';
import ReferenceRangeCard from '@/components/HealthDetail/ReferenceRangeCard.vue';
import { hemoglobinReferenceData } from '@/config/indicatorRanges';
import { CHECK_TYPE } from '@/constants/check_type_constants';
import i18n from '@/language';
import { getIndicatorStatus } from '@/utils/checkups';
import ReportElement from '@/views/health/report2/components/ReportElement.vue';

const measurementAdvice = ref(i18n.global.t('views.hemoglobin.measurementAdvice'))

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

function getStatus(indicator, value) {
  return getIndicatorStatus({
    checkType: CHECK_TYPE.XHDB,
    indicator,
    value,
  });
}

const descriptionItems = computed(() => [
  {
    label: i18n.global.t('common.checkupTime'),
    value: latestData.value.measuredAt
  },
  {
    label: i18n.global.t('views.hemoglobin.indicators.hb'),
    value: latestData.value.hb, unit: 'g/L',
    status: getStatus(i18n.global.t('views.hemoglobin.indicators.hb'), latestData.value.hb, props.gender)
  },
  {
    label: i18n.global.t('views.hemoglobin.indicators.hct'),
    value: latestData.value.hct, unit: '%',
    status: getStatus(i18n.global.t('views.hemoglobin.indicators.hct'), latestData.value.hct, props.gender)
  },
]);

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

onMounted(() => {
  const hemoglobinList = props.data || [];
  chartData.labels = hemoglobinList.map(item => item.measuredAt)
  chartData.datasets[0].data = hemoglobinList.map(item => item.hb)
  chartData.datasets[1].data = hemoglobinList.map(item => item.hct)
})

</script>
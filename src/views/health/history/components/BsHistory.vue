<template>
  <HistoryDetailViewer v-if="userDefault" :descriptionItems="descriptionItems" :latestData="latestData"
    :aiSuggestion="latestData.aiSuggestion" aiSuggestionMaxHeight="260px" :chartData="chartData" chart-type="line" />

  <ReportElement v-else :chart-data="chartData" :descriptionItems="descriptionItems" :latestData="latestData"
    chartType="line" title="血糖检查">
    <ReferenceRangeCard :reference-data="bsReferenceData" :measurement-advice="measurementAdvice" :range-width="220" />
  </ReportElement>
</template>

<script setup>
import HistoryDetailViewer from '@/components/HealthDetail/HistoryDetailViewer.vue';
import ReferenceRangeCard from '@/components/HealthDetail/ReferenceRangeCard.vue';
import { bsReferenceData } from '@/config/indicatorRanges';
import { CHECK_TYPE } from '@/constants/check_type_constants';
import i18n from '@/language';
import { getIndicatorStatus } from '@/utils/checkups';
import ReportElement from '@/views/health/report2/components/ReportElement.vue';

const measurementAdvice = ref(i18n.global.t('views.bs.measurementAdvice'))


const props = defineProps({
  data: {
    type: Object,
    default: () => ({}),
  }, userDefault: {
    type: Boolean,
    default: true
  }
});

const latestData = computed(() => {
  return props.data[props.data.length - 1] || {};
});

function getStatus(indicator, value) {
  return getIndicatorStatus({
    checkType: CHECK_TYPE.BG,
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
    label: i18n.global.t('views.bs.indicators.bs'),
    value: latestData.value.bs, unit: 'mmolL',
    status: getStatus(i18n.global.t('views.bs.indicators.bs'), latestData.value.bs)
  },
]);

const chartData = reactive({
  labels: [],
  datasets: [{
    label: i18n.global.t('views.bs.indicators.bs'),
    data: [],
    borderColor: '#FF6384'
  }]
});

onMounted(() => {
  const bsList = props.data || [];
  chartData.labels = bsList.map(item => item.measuredAt)
  chartData.datasets[0].data = bsList.map(item => item.bs)
});

</script>
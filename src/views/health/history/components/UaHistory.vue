<template>
  <HistoryDetailViewer v-if="userDefault" :descriptionItems="descriptionItems" :latestData="latestData"
    :aiSuggestion="latestData.aiSuggestion" aiSuggestionMaxHeight="260px" :chartData="chartData" chart-type="line" />

  <ReportElement v-else :chart-data="chartData" :descriptionItems="descriptionItems" :latestData="latestData"
    chartType="line" title="尿酸检查">
    <ReferenceRangeCard :reference-data="uaReferenceData" :measurement-advice="measurementAdvice" :range-width="330" />
  </ReportElement>
</template>

<script setup>
import HistoryDetailViewer from '@/components/HealthDetail/HistoryDetailViewer.vue';
import ReferenceRangeCard from '@/components/HealthDetail/ReferenceRangeCard.vue';
import { uaReferenceData } from '@/config/indicatorRanges';
import { CHECK_TYPE } from '@/constants/check_type_constants';
import i18n from '@/language';
import { getIndicatorStatus } from '@/utils/checkups';
import ReportElement from '@/views/health/report2/components/ReportElement.vue';

const measurementAdvice = ref(i18n.global.t('views.ua.measurementAdvice'))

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
    checkType: CHECK_TYPE.UA,
    indicator,
    value,
    gender: props.gender,
  });
}

const descriptionItems = computed(() => [
  {
    label: i18n.global.t('common.checkupTime'),
    value: latestData.value.measuredAt
  },
  {
    label: i18n.global.t('views.ua.indicators.ua'),
    value: latestData.value.ua, unit: 'μmol/L',
    status: getStatus(i18n.global.t('views.ua.indicators.ua'), latestData.value.ua)
  },
]);

const chartData = reactive({
  labels: [],
  datasets: [{
    label: i18n.global.t('views.ua.indicators.ua'),
    data: [],
    borderColor: '#FF6384'
  }]
});

onMounted(() => {
  const uaList = props.data || [];
  chartData.labels = uaList.map(item => item.measuredAt)
  chartData.datasets[0].data = uaList.map(item => item.ua)
});

</script>
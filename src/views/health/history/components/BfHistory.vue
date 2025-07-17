<template>
  <HistoryDetailViewer v-if="userDefault" :descriptionItems="descriptionItems" :latestData="latestData"
    :aiSuggestion="latestData.aiSuggestion" aiSuggestionMaxHeight="130px" :chartData="chartData" chart-type="bar" />

  <ReportElement v-else :chart-data="chartData" :descriptionItems="descriptionItems" :latestData="latestData"
    chartType="line" title="血脂检查">
    <ReferenceRangeCard :reference-data="bfReferenceData" :measurement-advice="measurementAdvice" :range-width="200" />
  </ReportElement>
</template>

<script setup>
import HistoryDetailViewer from '@/components/HealthDetail/HistoryDetailViewer.vue';
import ReferenceRangeCard from '@/components/HealthDetail/ReferenceRangeCard.vue';
import { bfReferenceData } from '@/config/indicatorRanges';
import { CHECK_TYPE } from '@/constants/check_type_constants';
import i18n from '@/language';
import { getIndicatorStatus } from '@/utils/checkups';
import ReportElement from '@/views/health/report2/components/ReportElement.vue';

const measurementAdvice = ref(i18n.global.t('views.bf.measurementAdvice'))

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

function getStatus(indicator, value) {
  return getIndicatorStatus({
    checkType: CHECK_TYPE.BF,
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
    label: i18n.global.t('views.bf.indicators.cholesterol'),
    value: latestData.value.cholesterol,
    unit: 'mmol/L',
    status: getStatus(i18n.global.t('views.bf.indicators.cholesterol'), latestData.value.cholesterol)
  },
  {
    label: i18n.global.t('views.bf.indicators.hdl'),
    value: latestData.value.hdl,
    unit: 'mmol/L',
    status: getStatus(i18n.global.t('views.bf.indicators.hdl'), latestData.value.hdl)
  },
  {
    label: i18n.global.t('views.bf.indicators.ldl'),
    value: latestData.value.ldl,
    unit: 'mmol/L',
    status: getStatus(i18n.global.t('views.bf.indicators.ldl'), latestData.value.ldl)
  },
  {
    label: i18n.global.t('views.bf.indicators.trig'),
    value: latestData.value.trig,
    unit: 'mmol/L',
    status: getStatus(i18n.global.t('views.bf.indicators.trig'), latestData.value.trig)
  },
]);

const chartData = reactive({
  labels: [],
  datasets: [
    {
      label: i18n.global.t('views.bf.indicators.cholesterol'),
      data: [],
      borderColor: '#FF6384'
    },
    {
      label: i18n.global.t('views.bf.indicators.hdl'),
      data: [],
      borderColor: '#36A2EB'
    },
    {
      label: i18n.global.t('views.bf.indicators.ldl'),
      data: [],
      borderColor: '#4BC0C0'
    },
    {
      label: i18n.global.t('views.bf.indicators.trig'),
      data: [],
      borderColor: '#FF9F40'
    }
  ]
});

onMounted(() => {
  const lipidsList = props.data || [];
  chartData.labels = lipidsList.map(item => item.measuredAt);
  chartData.datasets[0].data = lipidsList.map(item => item.cholesterol);
  chartData.datasets[1].data = lipidsList.map(item => item.hdl);
  chartData.datasets[2].data = lipidsList.map(item => item.ldl);
  chartData.datasets[3].data = lipidsList.map(item => item.trig);
});
</script>
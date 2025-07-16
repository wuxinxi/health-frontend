<template>
  <HistoryDetailViewer :descriptionItems="descriptionItems" :latestData="latestData"
    :aiSuggestion="latestData.aiSuggestion" aiSuggestionMaxHeight="260px" :chartData="chartData" chart-type="line" />
</template>

<script setup>
import HistoryDetailViewer from '@/components/HealthDetail/HistoryDetailViewer.vue';
import { CHECK_TYPE } from '@/constants/check_type_constants';
import i18n from '@/language';
import { getIndicatorStatus } from '@/utils/checkups';

const props = defineProps({
  data: {
    type: Object,
    default: () => ({}),
  },
});

const latestData = computed(() => {
  return props.data[props.data.length - 1] || {};
});

function getStatus(indicator, value) {
  return getIndicatorStatus({
    checkType: CHECK_TYPE.BO,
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
    label: i18n.global.t('views.temperature.indicators.temperature'),
    value: latestData.value.temperature, unit: '°C',
    status: getStatus(i18n.global.t('views.temperature.indicators.temperature'), latestData.value.temperature)
  },
]);

const chartData = reactive({
  labels: [],
  datasets: [{
    label: i18n.global.t('views.temperature.chartData.label'),
    data: [],
    borderColor: '#FF6384'
  }]
});

onMounted(() => {
  const tempList = props.data || [];
  chartData.labels = tempList.map(item => item.measuredAt)
  chartData.datasets[0].data = tempList.map(item => item.temperature)
});

</script>
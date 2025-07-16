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
    checkType: CHECK_TYPE.UA,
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
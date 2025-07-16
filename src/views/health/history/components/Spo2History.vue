<template>
  <HistoryDetailViewer :descriptionItems="descriptionItems" :latestData="latestData"
    :aiSuggestion="latestData.aiSuggestion" aiSuggestionMaxHeight="220px" :chartData="chartData" chart-type="bar" />
</template>

<script setup>
import HistoryDetailViewer from '@/components/HealthDetail/HistoryDetailViewer.vue';
import { CHECK_TYPE } from '@/constants/check_type_constants';
import i18n from '@/language';
import { getIndicatorStatus } from '@/utils/checkups';

const props = defineProps({
  data: {
    type: Array,
    default: () => [],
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
    label: i18n.global.t('views.spo2.indicators.bloodOxygenSaturation'), value: latestData.value.bloodOxygenSaturation, unit: '%', status: getStatus(i18n.global.t('views.spo2.indicators.bloodOxygenSaturation'), latestData.value.bloodOxygenSaturation)
  },
  {
    label: i18n.global.t('views.spo2.indicators.heartRate'), value: latestData.value.heartRate, unit: `${i18n.global.t('views.ecg.units.bpm')}`, status: getStatus(i18n.global.t('views.spo2.indicators.heartRate'), latestData.value.heartRate)
  },
]);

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
  const spo2List = props.data;
  chartData.labels = spo2List.map(item => item.measuredAt);
  chartData.datasets[0].data = spo2List.map(item => item.bloodOxygenSaturation);
  chartData.datasets[1].data = spo2List.map(item => item.heartRate);
});
</script>
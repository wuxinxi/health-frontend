<template>
  <HistoryDetailViewer
    :descriptionItems="descriptionItems" 
    :latestData="latestData"
    :aiSuggestion="latestData.aiSuggestion"
    aiSuggestionMaxHeight="260px"
    :chartData="chartData"
    chart-type="line" />
</template>

<script setup>
import HistoryDetailViewer from '@/components/HealthDetail/HistoryDetailViewer.vue';
import i18n from '@/language';
import { computed, onMounted, reactive } from 'vue';

const props = defineProps({
  data: {
    type: Object,
    default: () => ({}),
  },
});

const latestData = computed(() => {
  return props.data[props.data.length - 1] || {};
});

const descriptionItems = computed(() => [
  { label: i18n.global.t('common.checkupTime'), value: latestData.value.measuredAt },
  { label: i18n.global.t('views.temperature.indicators.temperature'), value: latestData.value.temperature, unit: '°C' },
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
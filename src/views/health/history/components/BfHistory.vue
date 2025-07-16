<template>
  <HistoryDetailViewer
    :descriptionItems="descriptionItems"
    :latestData="latestData"
    :aiSuggestion="latestData.aiSuggestion"
    aiSuggestionMaxHeight="130px"
    :chartData="chartData"
    chart-type="bar" />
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
  { label: i18n.global.t('views.bf.indicators.cholesterol'), value: latestData.value.cholesterol, unit: 'mmol/L' },
  { label: i18n.global.t('views.bf.indicators.hdl'), value: latestData.value.hdl, unit: 'mmol/L' },
  { label: i18n.global.t('views.bf.indicators.ldl'), value: latestData.value.ldl, unit: 'mmol/L' },
  { label: i18n.global.t('views.bf.indicators.trig'), value: latestData.value.trig, unit: 'mmol/L' },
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
<template>
  <HistoryDetailViewer
    :descriptionItems="descriptionItems" 
    :latestData="latestData"
    :aiSuggestion="latestData.aiSuggestion"
    aiSuggestionMaxHeight="210px"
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
  { label: i18n.global.t('views.hemoglobin.indicators.hb'), value: `${latestData.value.systolicPressure}g/L` },
  { label: i18n.global.t('views.hemoglobin.indicators.hct'), value: `${latestData.value.systolicPressure}%` },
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
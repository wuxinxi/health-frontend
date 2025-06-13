<template>
  <HistoryDetailViewer
    :descriptionItems="descriptionItems" 
    :latestData="latestData"
    :aiSuggestion="latestData.aiSuggestion"
    aiSuggestionMaxHeight="220px"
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
  { label: i18n.global.t('views.tcmCi.type'), value: `${latestData.value.result}` },
  { label: i18n.global.t('views.tcmCi.score'), value: `${latestData.value.score}` },
]);

const chartData = reactive({
  labels: [],
  datasets: [{
    label: i18n.global.t('views.tcmCi.score'),
    data: [],
    borderColor: '#FF6384'
  }]
});

onMounted(() => {
  const tcmList = props.data || [];
  chartData.labels = tcmList.map(item => item.measuredAt)
  chartData.datasets[0].data = tcmList.map(item => item.score)
});

</script>
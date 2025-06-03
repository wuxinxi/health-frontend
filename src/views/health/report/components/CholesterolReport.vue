<template>
  <div class="cholesterol-report">
    <ReportDetailViewer
      :descriptionItems="descriptionItems"
      :aiSuggestion="latestData.ai_suggestion"
      aiSuggestionMaxHeight="130px"
      :chartData="chartData"
    />
  </div>
</template>

<script setup>
import { computed, onMounted, reactive } from 'vue';
import ReportDetailViewer from '@/components/HealthDetail/ReportDetailViewer.vue';
import i18n from '@/language';

const props = defineProps({
  data: {
    type: Array,
    default: () => [],
  },
});

const latestData = computed(() => {
  return props.data[props.data.length - 1] || {};
});

const descriptionItems = computed(() => [
  { label: '测量时间', value: latestData.value.measured_at },
  { label: '胆固醇', value: `${latestData.value.cholesterol} mmol/L` },
]);

const chartData = reactive({
  labels: [],
  datasets: [
    {
      label: i18n.global.t('views.cholesterol.indicators.cholesterol'),
      data: [],
      borderColor: '#FF6384'
    }
  ]
});

onMounted(() => {
  const cholesterolList = props.data || [];
  chartData.labels = cholesterolList.map(item => item.measured_at);
  chartData.datasets[0].data = cholesterolList.map(item => item.cholesterol);
});

</script>

<style scoped>
.cholesterol-report {
  padding: 20px;
}

</style>
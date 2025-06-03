<template>
  <div class="blood-fat-report">
    <ReportDetailViewer
      :descriptionItems="descriptionItems"
      :aiSuggestion="latestData.aiSuggestion"
      aiSuggestionMaxHeight="130px"
      :chartData="chartData"
      chart-type="bar"
    />
  </div>
</template>

<script setup>
import ReportDetailViewer from '@/components/HealthDetail/ReportDetailViewer.vue';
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
  { label: i18n.global.t('common.checkupTime'), value: latestData.value.measured_at },
  { label: i18n.global.t('views.bf.indicators.cholesterol'), value: `${latestData.value.cholesterol} mmol/L` },
  { label: i18n.global.t('views.bf.indicators.hdl'), value: `${latestData.value.hdl} mmol/L` },
  { label: i18n.global.t('views.bf.indicators.ldl'), value: `${latestData.value.ldl} mmol/L` },
  { label: i18n.global.t('views.bf.indicators.trig'), value: `${latestData.value.trig} mmol/L` },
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
  chartData.labels = lipidsList.map(item => item.measured_at);
  chartData.datasets[0].data = lipidsList.map(item => item.cholesterol);
  chartData.datasets[1].data = lipidsList.map(item => item.hdl);
  chartData.datasets[2].data = lipidsList.map(item => item.ldl);
  chartData.datasets[3].data = lipidsList.map(item => item.trig);
});
</script>

<style scoped>
.blood-fat-report {
  padding: 20px;
}


</style>
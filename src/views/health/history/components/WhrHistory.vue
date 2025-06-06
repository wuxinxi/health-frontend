<template>
  <HistoryDetailViewer
    :descriptionItems="descriptionItems" 
    :latestData="latestData"
    :aiSuggestion="latestData.aiSuggestion"
    aiSuggestionMaxHeight="180px"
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
  { label: i18n.global.t('views.whr.indicators.waistLine'), value: `${latestData.value.waistLine}` },
  { label: i18n.global.t('views.whr.indicators.hipLine'), value: `${latestData.value.hipLine}` },
  { label: i18n.global.t('views.whr.indicators.ratio'), value: `${latestData.value.ratio}` },
]);

const chartData = reactive({
  labels: [],
  datasets: [
    {
      label: i18n.global.t('views.whr.indicators.waistLine'),
      data: [],
      borderColor: '#FF6384'
    },
    {
      label: i18n.global.t('views.whr.indicators.hipLine'),
      data: [],
      borderColor: '#36A2EB'
    },
    {
      label: i18n.global.t('views.whr.indicators.ratio'),
      data: [],
      borderColor: '#4BC0C0'
    }
  ]
})

onMounted(() => {
  const whrList = props.data || [];
  chartData.labels = whrList.map(item => item.measuredAt)
  chartData.datasets[0].data = whrList.map(item => item.waistLine)
  chartData.datasets[1].data = whrList.map(item => item.hipLine)
  chartData.datasets[2].data = whrList.map(item => item.ratio)
});

const waistHipRateChart = ref(null);
let chartInstance = null;

const initChart = () => {
  if (waistHipRateChart.value) {
    chartInstance = echarts.init(waistHipRateChart.value);
    updateChart();
  }
};

const updateChart = () => {
  if (!chartInstance) return;

  const dates = props.data.map(item => item.measured_at.split(' ')[0]);
  const ratioData = props.data.map(item => parseFloat(item.ratio));

  const option = {
    tooltip: {
      trigger: 'axis',
    },
    legend: {
      data: ['腰臀比'],
    },
    xAxis: {
      type: 'category',
      data: dates,
    },
    yAxis: {
      type: 'value',
    },
    series: [
      {
        name: '腰臀比',
        type: 'line',
        data: ratioData,
      },
    ],
  };
  chartInstance.setOption(option);
};

onMounted(() => {
  initChart();
});

watch(() => props.data, () => {
  updateChart();
}, { deep: true });

</script>

<style scoped>
.waist-hip-rate-report {
  padding: 20px;
}
.chart-container {
  margin-top: 20px;
}
</style>
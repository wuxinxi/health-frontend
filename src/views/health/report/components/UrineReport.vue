<template>
  <ReportDetailViewer
    :descriptionItems="descriptionItems"
    :aiSuggestion="latestData.aiSuggestion"
    aiSuggestionMaxHeight="100px"
    :chartData="chartData"
    chart-type="bar" />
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
  { label: i18n.global.t('common.checkupTime'), value: latestData.value.measuredAt },
  { label: i18n.global.t('views.urine.occultBlood'), value: `${latestData.value.glu}` },
  { label: i18n.global.t('views.urine.glucose'), value: `${latestData.value.ket}` },
  { label: i18n.global.t('views.urine.leukocytes'), value: `${latestData.value.leu}` },
  { label: i18n.global.t('views.urine.nitrite'), value: `${latestData.value.nit}` },
  { label: i18n.global.t('views.urine.ph'), value: `${latestData.value.ph}` },
  { label: i18n.global.t('views.urine.protein'), value: `${latestData.value.pro}` },
  { label: i18n.global.t('views.urine.specificGravity'), value: `${latestData.value.sg}` },
  { label: i18n.global.t('views.urine.urobilinogen'), value: `${latestData.value.uro}` },
  { label: i18n.global.t('views.urine.vitaminC'), value: `${latestData.value.vc}` },
]);

const chartData = reactive({
  labels: [],
  datasets: [{
    label: i18n.global.t('views.urine.ph'),
    data: [],
    borderColor: '#FF6384'
  }, {
    label: i18n.global.t('views.urine.specificGravity'),
    data: [],
    borderColor: '#36A2EB'
  }]
})

onMounted(() => {
  const urineList = props.data || [];
  chartData.labels = urineList.map(item => item.measuredAt)
  chartData.datasets[0].data = urineList.map(item => item.ph)
  chartData.datasets[1].data = urineList.map(item => item.sg)
});

const urineChart = ref(null);
let chartInstance = null;

const initChart = () => {
  if (urineChart.value) {
    chartInstance = echarts.init(urineChart.value);
    updateChart();
  }
};

const updateChart = () => {
  if (!chartInstance) return;

  const dates = props.data.map(item => item.measured_at.split(' ')[0]);
  // For simplicity, only charting PH and SG as they are numerical.
  // Other string-based results are harder to chart meaningfully without further processing.
  const phData = props.data.map(item => parseFloat(item.ph));
  const sgData = props.data.map(item => parseFloat(item.sg));

  const option = {
    tooltip: {
      trigger: 'axis',
    },
    legend: {
      data: ['PH', '比重'],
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
        name: 'PH',
        type: 'line',
        data: phData,
      },
      {
        name: '比重',
        type: 'line',
        data: sgData,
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
.urine-report {
  padding: 20px;
}
.chart-container {
  margin-top: 20px;
}
</style>
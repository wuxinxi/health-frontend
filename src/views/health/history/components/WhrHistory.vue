<template>
  <HistoryDetailViewer v-if="userDefault" :descriptionItems="descriptionItems" :latestData="latestData"
    :aiSuggestion="latestData.aiSuggestion" aiSuggestionMaxHeight="180px" :chartData="chartData" chart-type="line" />

  <ReportElement v-else :chart-data="chartData" :descriptionItems="descriptionItems" :latestData="latestData"
    chartType="line" title="腰臀比检查">
    <ReferenceRangeCard :reference-data="whrReferenceData" :measurement-advice="measurementAdvice" :range-width="200" />
  </ReportElement>
</template>

<script setup>
import HistoryDetailViewer from '@/components/HealthDetail/HistoryDetailViewer.vue';
import ReferenceRangeCard from '@/components/HealthDetail/ReferenceRangeCard.vue';
import { whrReferenceData } from '@/config/indicatorRanges';
import { CHECK_TYPE } from '@/constants/check_type_constants';
import i18n from '@/language';
import { getIndicatorStatus } from '@/utils/checkups';
import ReportElement from '@/views/health/report2/components/ReportElement.vue';

const measurementAdvice = ref(i18n.global.t('views.whr.measurementAdvice'))

const props = defineProps({
  data: {
    type: Object,
    default: () => ({}),
  },
  userDefault: {
    type: Boolean,
    default: true
  },
});

const latestData = computed(() => {
  return props.data[props.data.length - 1] || {};
});

function getStatus(indicator, value) {
  return getIndicatorStatus({
    checkType: CHECK_TYPE.WAIST,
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
    label: i18n.global.t('views.whr.indicators.waistLine'),
    value: `${latestData.value.waistLine}`,
    status: getStatus(i18n.global.t('views.whr.indicators.waistLine'), latestData.value.waistLine)
  },
  {
    label: i18n.global.t('views.whr.indicators.hipLine'),
    value: `${latestData.value.hipLine}`,
    status: getStatus(i18n.global.t('views.whr.indicators.hipLine'), latestData.value.hipLine)
  },
  {
    label: i18n.global.t('views.whr.indicators.ratio'),
    value: `${latestData.value.ratio}`, status: getStatus(i18n.global.t('views.whr.indicators.ratio'), latestData.value.ratio)
  },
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
<template>
  <div class="ecg-report">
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
  { label: '心率 (HR)', value: `${latestData.value.HR} bpm` },
  { label: 'PR 间期', value: `${latestData.value.PR} ms` },
  { label: 'QRS 间期', value: `${latestData.value.QRS} ms` },
  { label: 'QT 间期', value: `${latestData.value.QT} ms` },
  { label: '校正后的 QT 间期', value: `${latestData.value.QTc} ms` },
  { label: 'P 波持续时间', value: `${latestData.value.Pd} ms` },
  { label: 'RV5 导联电压', value: `${latestData.value.RV5} mV` },
  { label: 'RV6 导联电压', value: `${latestData.value.RV6} mV` },
  { label: 'SV1 导联电压', value: `${latestData.value.SV1} mV` },
  { label: 'SV2 导联电压', value: `${latestData.value.SV2} mV` },
  { label: 'P 波轴', value: `${latestData.value.PAxis} °` },
  { label: 'QRS 波轴', value: `${latestData.value.QRSAxis} °` },
  { label: 'T 波轴', value: `${latestData.value.TAxis} °` },
  { label: '心电图结果描述', value: latestData.value.RESULT },
  { label: '文件路径', value: latestData.value.filePath },
]);

const chartData = reactive({
  labels: [],
  datasets: [
    {
      label: i18n.global.t('views.ecg.indicators.HR'),
      data: [],
      borderColor: '#FF6384'
    },
    {
      label: i18n.global.t('views.ecg.indicators.PR'),
      data: [],
      borderColor: '#4BC0C0'
    },
    {
      label: i18n.global.t('views.ecg.indicators.QRS'),
      data: [],
      borderColor: '#FFCD56'
    },
    {
      label: i18n.global.t('views.ecg.indicators.QT'),
      data: [],
      borderColor: '#36A2EB'
    }
  ]
});

onMounted(() => {
  const ecgList = props.data || [];
  chartData.labels = ecgList.map(item => item.measured_at);
  chartData.datasets[0].data = ecgList.map(item => item.HR);
  chartData.datasets[1].data = ecgList.map(item => item.PR);
  chartData.datasets[2].data = ecgList.map(item => item.QRS);
  chartData.datasets[3].data = ecgList.map(item => item.QT);
});

</script>

<style scoped>
.ecg-report {
  padding: 20px;
}

</style>
<template>
  <HistoryDetailViewer
    :descriptionItems="descriptionItems" 
    :latestData="latestData"
    :aiSuggestion="latestData.aiSuggestion"
    aiSuggestionMaxHeight="100px"
    :chartData="chartData"
    chart-type="line" />
</template>

<script setup>
import { computed, onMounted, reactive } from 'vue';
import HistoryDetailViewer from '@/components/HealthDetail/HistoryDetailViewer.vue';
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

const descriptionItems = computed(() => {
  const data = latestData.value || {};
  const validItems = [];

  const addItem = (label, value, unit = '') => {
    if (value !== undefined && value !== null && value !== '') {
      validItems.push({ 
        label, 
        value: unit ? `${value} ${unit}` : value 
      });
    }
  };

  addItem('测量时间', data.measuredAt);
  addItem('心率 (HR)', data.hr, 'bpm');
  addItem('PR 间期', data.pr, 'ms');
  addItem('QRS 间期', data.qrs, 'ms');
  addItem('QT 间期', data.qt, 'ms');
  addItem('校正后的 QT 间期', data.qtc, 'ms');
  addItem('P 波持续时间', data.pd, 'ms');
  addItem('RV5 导联电压', data.rv5, 'mV');
  addItem('RV6 导联电压', data.rv6, 'mV');
  addItem('SV1 导联电压', data.rv1, 'mV');
  addItem('SV2 导联电压', data.sv2, 'mV');
  addItem('P 波轴', data.paxis, '°');
  addItem('QRS 波轴', data.qrsaxis, '°');
  addItem('T 波轴', data.taxis, '°');
  addItem('心电图结果描述', data.RESULT);

  return validItems;
});

const chartData = reactive({
  labels: [],
  datasets: [
    {
      label: i18n.global.t('views.spo2.indicators.heartRate'),
      data: [],
      borderColor: '#FF6384'
    }
  ]
});

onMounted(() => {
  const ecgList = props.data || [];
  chartData.labels = ecgList.map(item => item.measuredAt);
  chartData.datasets[0].data = ecgList.map(item => item.hr);
});

</script>
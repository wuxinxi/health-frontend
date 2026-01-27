<template>
  <HistoryDetailViewer v-if="userDefault" :descriptionItems="descriptionItems" :latestData="latestData"
    :aiSuggestion="latestData.aiSuggestion" :aiSuggestionMaxHeight="dynamicAiHeight" :chartData="chartData" chart-type="line" />

  <ReportElement v-else :chart-data="chartData" :descriptionItems="descriptionItems" :latestData="latestData"
    chartType="line" title="心电图检查">
    <ReferenceRangeCard :reference-data="ecgReferenceData" :measurement-advice="measurementAdvice" :range-width="200" />
  </ReportElement>
</template>

<script setup>
import HistoryDetailViewer from '@/components/HealthDetail/HistoryDetailViewer.vue';
import ReferenceRangeCard from '@/components/HealthDetail/ReferenceRangeCard.vue';
import { ecgIndicatorRanges, ecgReferenceData } from '@/config/indicatorRanges';
import i18n from '@/language';
import { getEcgStatusClass } from '@/utils/checkups';
import ReportElement from '@/views/health/report2/components/ReportElement.vue';

const measurementAdvice = ref(i18n.global.t('views.ecg.measurementAdvice'))

const props = defineProps({
  data: {
    type: Array,
    default: () => [],
  },
  userDefault: {
    type: Boolean,
    default: true
  },
});

const latestData = computed(() => {
  return props.data[props.data.length - 1] || {};
});

function getStatus(key, value) {
  return getEcgStatusClass({
    ecgIndicatorRanges,
    key,
    value,
  });
}

const descriptionItems = computed(() => {
  const data = latestData.value || {};
  const validItems = [];

  const addItem = (label, value, unit = '', status) => {
    if (value !== undefined && value !== null && value !== '') {
      validItems.push({
        label,
        value: value,
        unit: unit,
        status: status
      });
    }
  };

  addItem('测量时间', data.measuredAt);
  addItem('心率 (HR)', data.hr, 'bpm', getStatus('hr', data.hr));
  addItem('PR 间期', data.pr, 'ms', getStatus('pr', data.pr));
  addItem('QRS 间期', data.qrs, 'ms', getStatus('qrs', data.qrs));
  addItem('QT 间期', data.qt, 'ms', getStatus('qt', data.qt));
  addItem('校正后的 QT 间期', data.qtc, 'ms', getStatus('qtc', data.qtc));
  addItem('P 波持续时间', data.pd, 'ms', getStatus('pd', data.pd));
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

const dynamicAiHeight = computed(() => {
  return descriptionItems.value.length <= 2 ? '240px' : '100px';
});
</script>
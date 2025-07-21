<template>
  <HistoryDetailViewer v-if="userDefault" :descriptionItems="descriptionItems" :latestData="latestData"
    :aiSuggestion="latestData.aiSuggestion" aiSuggestionMaxHeight="100px" :chartData="nonChartData" :showChart="false"
    :showCustomSlot="true" chart-type="bar">
    <Scl90Chart :data="chartData" />
  </HistoryDetailViewer>

  <ReportElement v-else :chart-data="nonChartData" :show-history-trend="false" :descriptionItems="descriptionItems"
    :latestData="latestData" chartType="line" title="SCL90检查">
    <template #leading-content>
      <div class="result-item">
        <label>{{ $t('views.scl90.result') }}：</label>
        <div class="value" style="margin-top: 5px;">{{ latestData.result }}</div>
      </div>
    </template>
    <Scl90ChartCanvas :data="chartData" />
  </ReportElement>
</template>

<script setup>
import HistoryDetailViewer from '@/components/HealthDetail/HistoryDetailViewer.vue';
import Scl90Chart from '@/components/HealthDetail/Scl90Chart.vue';
import Scl90ChartCanvas from '@/components/HealthDetail/Scl90ChartCanvas.vue';
import i18n from '@/language';
import ReportElement from '@/views/health/report2/components/ReportElement.vue';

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

const chartData = ref([])

const latestData = computed(() => {
  return props.data[props.data.length - 1] || {};
});

const descriptionItems = computed(() => [
  { label: i18n.global.t('common.checkupTime'), value: latestData.value.measuredAt },
  { label: i18n.global.t('views.scl90.totalScore'), value: latestData.value.totalScore },
  { label: i18n.global.t('views.scl90.totalAvg'), value: latestData.value.totalAvg },
  { label: i18n.global.t('views.scl90.positiveAvg'), value: latestData.value.positiveAvg },
  { label: i18n.global.t('views.scl90.positiveCount'), value: latestData.value.positiveCount },
  { label: i18n.global.t('views.scl90.negativeCount'), value: latestData.value.negativeCount },
]);

const nonChartData = reactive({
  labels: [],
  datasets: [
    {
      label: '',
      data: [],
      borderColor: '#FF6384'
    },
  ]
});

onMounted(() => {
  const scl90Info = latestData.value;
  chartData.value = [
    scl90Info.somatizationFactorScore,
    scl90Info.obsessiveCompulsiveFactorScore,
    scl90Info.interpersonalSensitivityFactorScore,
    scl90Info.depressionFactorScore,
    scl90Info.anxietyFactorScore,
    scl90Info.hostilityFactorScore,
    scl90Info.phobicAnxietyFactorScore,
    scl90Info.paranoidIdeationFactorScore,
    scl90Info.psychoticismFactorScore,
    scl90Info.otherFactorScore,
  ]
});
</script>
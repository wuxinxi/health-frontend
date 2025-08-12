<template>
  <HistoryDetailViewer v-if="userDefault" :descriptionItems="descriptionItems" :latestData="latestData"
    :aiSuggestion="latestData.aiSuggestion" aiSuggestionMaxHeight="180px" :chartData="chartData" chart-type="bar" />

  <ReportElement v-else :chart-data="chartData" :descriptionItems="descriptionItems" :latestData="latestData"
    chartType="bar" title="血压检测">
    <div class="bp-range">
      <!-- <img src="@/assets/images/bp_range.svg" /> -->
      <BpRangeSvg :systolic-pressure="latestData.systolicPressure" :diastolic-pressure="latestData.diastolicPressure" />
    </div>
  </ReportElement>
</template>

<script setup>
import HistoryDetailViewer from '@/components/HealthDetail/HistoryDetailViewer.vue';
import { CHECK_TYPE } from '@/constants/check_type_constants';
import i18n from '@/language';
import { getIndicatorStatus } from '@/utils/checkups';
import ReportElement from '@/views/health/report2/components/ReportElement.vue';
import BpRangeSvg from '@/views/components/BpRangeSvg.vue';

const props = defineProps({
  data: {
    type: Object,
    default: () => ({}),
  },
  userDefault: {
    type: Boolean,
    default: true
  }
});

const latestData = computed(() => {
  return props.data[props.data.length - 1] || {};
});

const bpFields = [
  { key: 'systolicPressure', label: i18n.global.t('views.bp.indicators.systolic'), unit: 'mmHg' },
  { key: 'diastolicPressure', label: i18n.global.t('views.bp.indicators.diastolic'), unit: 'mmHg' },
  { key: 'heartRate', label: i18n.global.t('views.bp.indicators.heartRate'), unit: i18n.global.t('views.ecg.units.bpm') },
];

const descriptionItems = computed(() => [
  { label: i18n.global.t('common.checkupTime'), value: latestData.value.measuredAt },
  ...bpFields.map(f => ({
    label: f.label,
    value: latestData.value[f.key],
    unit: f.unit,
    status: getIndicatorStatus({
      checkType: CHECK_TYPE.BP,
      indicator: f.label,
      value: latestData.value[f.key],
    })
  }))
]);

const chartData = reactive({
  labels: [],
  datasets: [{
    label: i18n.global.t('views.bp.indicators.systolic'),
    data: [],
    borderColor: '#FF6384'
  }, {
    label: i18n.global.t('views.bp.indicators.diastolic'),
    data: [],
    borderColor: '#36A2EB'
  }, {
    label: i18n.global.t('views.bp.indicators.heartRate'),
    data: [],
    borderColor: '#4BC0C0'
  }]
})


onMounted(() => {
  const bpList = props.data || [];
  chartData.labels = bpList.map(item => item.measuredAt)
  chartData.datasets[0].data = bpList.map(item => item.systolicPressure)
  chartData.datasets[1].data = bpList.map(item => item.diastolicPressure)
  chartData.datasets[2].data = bpList.map(item => item.heartRate)
});

</script>
<style scoped>
.bp-range {
  margin-top: 20px;
  margin-bottom: -20px;
  display: flex;
  justify-content: center;
}
</style>
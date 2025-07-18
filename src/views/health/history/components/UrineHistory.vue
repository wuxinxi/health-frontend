<template>
  <HistoryDetailViewer v-if="userDefault" :descriptionItems="descriptionItems" :latestData="latestData"
    :aiSuggestion="latestData.aiSuggestion" aiSuggestionMaxHeight="100px" :chartData="chartData" chart-type="bar" />

  <ReportElement v-else :chart-data="chartData" :descriptionItems="descriptionItems" :latestData="latestData"
    chartType="bar" title="尿常规检查">
    <ReferenceRangeCard :reference-data="urineReferenceData" :measurement-advice="measurementAdvice"
      :range-width="240" />
  </ReportElement>
</template>

<script setup>
import HistoryDetailViewer from '@/components/HealthDetail/HistoryDetailViewer.vue';
import ReferenceRangeCard from '@/components/HealthDetail/ReferenceRangeCard.vue';
import { urineReferenceData } from '@/config/indicatorRanges';
import { CHECK_TYPE } from '@/constants/check_type_constants';
import i18n from '@/language';
import { determineResultStatus, getIndicatorStatus } from '@/utils/checkups';
import ReportElement from '@/views/health/report2/components/ReportElement.vue';

const measurementAdvice = ref(i18n.global.t('views.urine.measurementAdvice'))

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
    checkType: CHECK_TYPE.UE,
    indicator,
    value,
  });
}

const descriptionItems = computed(() => [
  { label: i18n.global.t('common.checkupTime'), value: latestData.value.measuredAt },
  { label: i18n.global.t('views.urine.occultBlood'), value: `${latestData.value.glu || ''}`, status: determineResultStatus(`${latestData.value.glu || ''}`) },
  { label: i18n.global.t('views.urine.glucose'), value: `${latestData.value.ket || ''}`, status: determineResultStatus(`${latestData.value.ket || ''}`) },
  { label: i18n.global.t('views.urine.leukocytes'), value: `${latestData.value.leu || ''}`, status: determineResultStatus(`${latestData.value.leu || ''}`) },
  { label: i18n.global.t('views.urine.nitrite'), value: `${latestData.value.nit || ''}`, status: determineResultStatus(`${latestData.value.nit || ''}`) },
  { label: i18n.global.t('views.urine.ph'), value: `${latestData.value.ph || ''}`, status: getStatus(i18n.global.t('views.urine.ph'), latestData.value.ph || '') },
  { label: i18n.global.t('views.urine.protein'), value: `${latestData.value.pro || ''}`, status: determineResultStatus(`${latestData.value.pro || ''}`) },
  { label: i18n.global.t('views.urine.specificGravity'), value: `${latestData.value.sg || ''}`, status: getStatus(i18n.global.t('views.urine.specificGravity'), latestData.value.sg || '') },
  { label: i18n.global.t('views.urine.urobilinogen'), value: `${latestData.value.uro || ''}` },
  { label: i18n.global.t('views.urine.vitaminC'), value: `${latestData.value.vc || ''}`, status: determineResultStatus(`${latestData.value.vc || ''}`) },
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

</script>
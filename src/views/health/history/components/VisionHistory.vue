<template>
  <VisionHistoryViewer v-if="userDefault" :left-items="leftItems" :right-items="rightItems" :latest-data="latestData"
    :chart-data="chartData" />

  <ReportVisionElement v-else :chart-data="chartData" :left-items="leftItems" :right-items="rightItems"
    :latestData="latestData" chartType="bar" title="视力检查">
    <ReferenceRangeCard :reference-data="visionReferenceData" :measurement-advice="measurementAdvice"
      :range-width="210" />
  </ReportVisionElement>
</template>

<script setup>
import ReferenceRangeCard from '@/components/HealthDetail/ReferenceRangeCard.vue';
import { visionReferenceData } from '@/config/indicatorRanges';
import { CHECK_TYPE } from '@/constants/check_type_constants';
import i18n from '@/language';
import { getIndicatorStatus } from '@/utils/checkups';
import ReportVisionElement from '@/views/health/report2/components/ReportVisionElement.vue';

import VisionHistoryViewer from './VisionHistoryViewer.vue';

const measurementAdvice = ref(i18n.global.t('views.vision.measurementAdvice'))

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
    checkType: CHECK_TYPE.VISION,
    indicator,
    value,
  });
}

const leftItems = computed(() => [
  { label: i18n.global.t('common.checkupTime'), value: latestData.value.measuredAt },
  { label: i18n.global.t('views.vision.indicators.vision'), value: `${latestData.value.eleft}`, status: getStatus(i18n.global.t('views.vision.indicators.vision'), latestData.value.eleft) },
  { label: i18n.global.t('views.vision.indicators.sphere'), value: `${latestData.value.qjsLeft}`, status: getStatus(i18n.global.t('views.vision.indicators.sphere'), latestData.value.qjsLeft) },
  { label: i18n.global.t('views.vision.indicators.cylinder'), value: `${latestData.value.zdaLeft}`, status: getStatus(i18n.global.t('views.vision.indicators.cylinder'), latestData.value.zdaLeft) },
  { label: i18n.global.t('views.vision.indicators.axis'), value: `${latestData.value.zjcLeft}`, status: getStatus(i18n.global.t('views.vision.indicators.axis'), latestData.value.zjcLeft) },
]);

const rightItems = computed(() => [
  { label: i18n.global.t('common.checkupTime'), value: latestData.value.measuredAt },
  { label: i18n.global.t('views.vision.indicators.vision'), value: `${latestData.value.eright}`, status: getStatus(i18n.global.t('views.vision.indicators.vision'), latestData.value.eright) },
  { label: i18n.global.t('views.vision.indicators.sphere'), value: `${latestData.value.qjsRight}`, status: getStatus(i18n.global.t('views.vision.indicators.sphere'), latestData.value.qjsRight) },
  { label: i18n.global.t('views.vision.indicators.cylinder'), value: `${latestData.value.zdaRight}`, status: getStatus(i18n.global.t('views.vision.indicators.cylinder'), latestData.value.zdaRight) },
  { label: i18n.global.t('views.vision.indicators.axis'), value: `${latestData.value.zjcRight}`, status: getStatus(i18n.global.t('views.vision.indicators.axis'), latestData.value.zjcRight) },
]);

const chartData = reactive({
  labels: [],
  datasets: [{
    label: i18n.global.t('views.vision.chart.leftEye'),
    data: [],
    borderColor: '#FF6384'
  }, {
    label: i18n.global.t('views.vision.chart.rightEye'),
    data: [],
    borderColor: '#36A2EB'
  }]
})

onMounted(() => {
  const visionList = props.data || [];
  chartData.labels = visionList.map(item => item.measuredAt)
  chartData.datasets[0].data = visionList.map(item => item.eleft)
  chartData.datasets[1].data = visionList.map(item => item.eright)
});


</script>

<style scoped></style>
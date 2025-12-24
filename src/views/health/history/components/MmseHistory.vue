<template>
  <HistoryDetailViewer v-if="userDefault" :descriptionItems="descriptionItems" :latestData="latestData"
    :aiSuggestion="latestData.aiSuggestion" aiSuggestionMaxHeight="260px" :chartData="chartData" chart-type="line" />

  <ReportElement v-else :chart-data="chartData" :descriptionItems="descriptionItems" :latestData="latestData"
    chartType="line" title="MMSE 复筛">
    <ReferenceRangeCard :reference-data="mmseReferenceData" :measurement-advice="measurementAdvice"
      :range-width="280" />
  </ReportElement>
</template>

<script setup>
import HistoryDetailViewer from '@/components/HealthDetail/HistoryDetailViewer.vue';
import ReferenceRangeCard from '@/components/HealthDetail/ReferenceRangeCard.vue';
import { mmseReferenceData } from '@/config/indicatorRanges';
import { CHECK_TYPE } from '@/constants/check_type_constants';
import i18n from '@/language';
import { getIndicatorStatus } from '@/utils/checkups';
import ReportElement from '@/views/health/report2/components/ReportElement.vue';

const measurementAdvice = ref('');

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
    checkType: CHECK_TYPE.MMSE_SCREENING,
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
    label: i18n.global.t('views.mmse.rawScore'),
    value: latestData.value.rawScore, unit: '',
    status: getStatus(i18n.global.t('views.mmse.rawScore'), latestData.value.rawScore)
  },
   {
    label: i18n.global.t('views.mmse.correctedScore'),
    value: latestData.value.correctedScore, unit: '',
    status: getStatus(i18n.global.t('views.mmse.correctedScore'), latestData.value.correctedScore)
  },
]);

const chartData = reactive({
  labels: [],
  datasets: [{
    label: i18n.global.t('views.ad8.score'),
    data: [],
    borderColor: '#FF6384'
  }]
});

onMounted(() => {
  const tempList = props.data || [];
  chartData.labels = tempList.map(item => item.measuredAt)
  chartData.datasets[0].data = tempList.map(item => item.correctedScore)
});

</script>
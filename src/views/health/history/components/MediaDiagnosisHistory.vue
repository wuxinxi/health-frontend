<template>
  <HistoryDetailViewer v-if="userDefault" :descriptionItems="descriptionItems" :latestData="latestData"
    :aiSuggestion="latestData.aiSuggestion" aiSuggestionMaxHeight="220px" :chartData="nonChartData" :showChart="false"
    :showCustomSlot="true" chart-type="line">
    <el-card class="card-box" :header="$t('views.mediaDiagnosis.aiAnalysis')">
      <AiSuggestionViewer :show-title="false" :aiSuggestion="latestData.aiAnalysis"
        :dialog-title="$t('views.mediaDiagnosis.aiAnalysis')" maxHeight="300px" :maxLines="-1"/>
    </el-card>
  </HistoryDetailViewer>

  <ReportElement v-else :show-history-trend="false" :descriptionItems="descriptionItems" :latestData="latestData"
    chartType="line" title="望颜观舌">
    <div class="ai-suggestion" v-if="latestData.aiAnalysis">
      <label>AI分析：</label>
      <MarkdownViewer :content="latestData.aiAnalysis" :maxLines="-1" />
    </div>
  </ReportElement>
</template>

<script setup>
import AiSuggestionViewer from '@/components/HealthDetail/AiSuggestionViewer.vue';
import HistoryDetailViewer from '@/components/HealthDetail/HistoryDetailViewer.vue';
import MarkdownViewer from '@/components/MarkdownViewer';
import i18n, { symptomLabel } from '@/language';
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

const latestData = computed(() => {
  return props.data[props.data.length - 1] || {};
});

const list = ref([])

const descriptionItems = computed(() => [
  { label: i18n.global.t('common.checkupTime'), value: latestData.value.measuredAt },
  { label: i18n.global.t('views.mediaDiagnosis.userSymptoms'), value: `${getSymptoms(latestData.value.symptomSurvey)}` },
]);

const nonChartData = reactive({
  labels: [],
  datasets: [{
    label: i18n.global.t('views.tcmCi.score'),
    data: [],
    borderColor: '#FF6384'
  }]
});

onMounted(() => {
  list.value = props.data || [];
});

function getSymptoms(symptoms) {
  if (Array.isArray(symptoms)) {
    return symptoms.map(item => symptomLabel(item)).join(';  ')
  }
}

</script>
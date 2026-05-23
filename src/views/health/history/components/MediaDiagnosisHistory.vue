<template>
  <HistoryDetailViewer v-if="userDefault" :descriptionItems="descriptionItems" :latestData="latestData"
    :aiSuggestion="latestData.aiSuggestion" aiSuggestionMaxHeight="220px" :chartData="nonChartData" :showChart="false"
    :showCustomSlot="false" :aiSuggestionAllowImages="false" chart-type="line">
    <!-- <el-card class="card-box" :header="$t('views.mediaDiagnosis.aiAnalysis')">
      <AiSuggestionViewer :show-title="false" :aiSuggestion="latestData.aiAnalysis" :allow-images="false"
        :dialog-title="$t('views.mediaDiagnosis.aiAnalysis')" maxHeight="300px" :maxLines="-1" />
    </el-card> -->
  </HistoryDetailViewer>

  <ReportElement v-else :show-history-trend="false" :descriptionItems="descriptionItems" :latestData="latestData"
    chartType="line" title="望颜观舌">
    <template #leading-content>
      <el-card class="card-box">
        <div class="image-gallery">
          <el-image :src="latestData.faceImgUrl" alt="Image 1" class="gallery-image"
            :preview-src-list="[latestData.faceImgUrl, latestData.tongueImgUrl]" :initial-index="0"
            preview-teleported />
          <el-image :src="latestData.tongueImgUrl" alt="Image 2" class="gallery-image"
            :preview-src-list="[latestData.faceImgUrl, latestData.tongueImgUrl]" :initial-index="1"
            preview-teleported />
        </div>
      </el-card>
    </template>
    <div class="ai-suggestion" v-if="latestData.aiSuggestion">
      <label>AI建议：</label>
      <MarkdownViewer :content="latestData.aiSuggestion" :maxLines="-1" :allow-images="false" />
    </div>
  </ReportElement>
</template>

<script setup>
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
  const last = props.data[props.data.length - 1] || {};
  const prefix = import.meta.env.VITE_APP_BASE_API
  if (last.tongueImgUrl && !last.tongueImgUrl.startsWith(prefix)) {
    last.tongueImgUrl = `${prefix}${last.tongueImgUrl}`;
  }
  if (last.faceImgUrl && !last.faceImgUrl.startsWith(prefix)) {
    last.faceImgUrl = `${prefix}${last.faceImgUrl}`;
  }
  return last;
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

<style scoped>
.image-gallery {
  display: flex;
  gap: 20px;
}

.gallery-image {
  max-width: 100%;
  height: 100px;
  border-radius: 8px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}
</style>

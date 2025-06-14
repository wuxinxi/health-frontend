<template>
  <HistoryDetailViewer
    :descriptionItems="descriptionItems" 
    :latestData="latestData"
    :aiSuggestion="latestData.aiSuggestion"
    aiSuggestionMaxHeight="220px"
    :chartData="nonChartData"
    :showChart="false"
    :showCustomSlot="true"
    chart-type="line" >
    <el-card class="card-box" :header="$t('common.historyTrends')">
      <el-table :data="tcmList" style="width: 100%">
        <el-table-column prop="result" :label="$t('views.tcmCi.type')"></el-table-column>
        <el-table-column prop="score" :label="$t('views.tcmCi.score')"></el-table-column>
        <el-table-column prop="measuredAt" :label="$t('common.checkupTime')" width="180"></el-table-column>
      </el-table>
    </el-card>
    </HistoryDetailViewer>
</template>

<script setup>
import HistoryDetailViewer from '@/components/HealthDetail/HistoryDetailViewer.vue';
import i18n from '@/language';
import { computed, onMounted, reactive } from 'vue';

const props = defineProps({
  data: {
    type: Object,
    default: () => ({}),
  },
});

const latestData = computed(() => {
  return props.data[props.data.length - 1] || {};
});

const tcmList = ref([])

const descriptionItems = computed(() => [
  { label: i18n.global.t('common.checkupTime'), value: latestData.value.measuredAt },
  { label: i18n.global.t('views.tcmCi.type'), value: `${latestData.value.result}` },
  { label: i18n.global.t('views.tcmCi.score'), value: `${latestData.value.score}` },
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
   tcmList.value = props.data || [];
});

</script>
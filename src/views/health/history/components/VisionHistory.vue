<template>
  <div class="report-container">
    <!-- 左侧：最近一次体检详情 -->
    <div class="latest-details">
      <div class="latest-details-header">
        <h4>{{ $t('common.lastDetail') }}</h4>
        <el-button type="primary" size="small" @click="handleDetail">{{ $t('common.viewDetail') }}</el-button>
      </div>
      <h5>{{ $t('views.vision.leftEye.title') }}</h5>
      <el-descriptions :column="1" border class="details-descriptions">
        <el-descriptions-item
          v-for="item in leftItems"
          :key="item.label"
          :label="item.label"
        >
          {{ item.value }}
        </el-descriptions-item>
      </el-descriptions>
      <h5>{{ $t('views.vision.rightEye.title') }}</h5>
      <el-descriptions :column="1" border class="details-descriptions">
        <el-descriptions-item
          v-for="item in rightItems"
          :key="item.label"
          :label="item.label"
        >
          {{ item.value }}
        </el-descriptions-item>
      </el-descriptions>
      <AiSuggestionViewer :aiSuggestion="latestData.aiSuggestion" maxHeight="100px" />
    </div>

    <!-- 右侧：历史趋势 -->
    <div class="trend-chart">
      <h4>{{ $t('route.history') }}</h4>
      <TrendCard :chart-data="chartData" default-type="bar"/>
    </div>
  </div>
</template>

<script setup>
import AiSuggestionViewer from '@/components/HealthDetail/AiSuggestionViewer.vue'
import TrendCard from '@/components/HealthDetail/TrendCard.vue'
import { getCheckupDetailPath } from '@/config/checkupRoutes'
import i18n from '@/language'
import { ElDescriptions, ElDescriptionsItem } from 'element-plus'
const { proxy } = getCurrentInstance();

const props = defineProps({
  data: {
    type: Object,
    default: () => ({}),
  },
});

const latestData = computed(() => {
  return props.data[props.data.length - 1] || {};
});

const leftItems = computed(() => [
  { label: i18n.global.t('common.checkupTime'), value: latestData.value.measuredAt },
  { label: i18n.global.t('views.vision.indicators.vision'), value: `${latestData.value.eleft}` },
  { label: i18n.global.t('views.vision.indicators.sphere'), value: `${latestData.value.qjsLeft}` },
  { label: i18n.global.t('views.vision.indicators.cylinder'), value: `${latestData.value.zdaLeft}` },
  { label: i18n.global.t('views.vision.indicators.axis'), value: `${latestData.value.zjcLeft}` },
]);

const rightItems = computed(() => [
  { label: i18n.global.t('common.checkupTime'), value: latestData.value.measuredAt },
  { label: i18n.global.t('views.vision.indicators.vision'), value: `${latestData.value.eright}` },
  { label: i18n.global.t('views.vision.indicators.sphere'), value: `${latestData.value.qjsRight}` },
  { label: i18n.global.t('views.vision.indicators.cylinder'), value: `${latestData.value.zdaRight}` },
  { label: i18n.global.t('views.vision.indicators.axis'), value: `${latestData.value.zjcRight}` },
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

function handleDetail() {
  const item = latestData.value
  const id = item.checkupId
  const archiveId = btoa(item.archiveId)
  const userId = btoa(item.userId)
  const checkType = item.checkType

  const routePath = getCheckupDetailPath(checkType, id)
  if (!routePath) {
    proxy.$modal.msgError(i18n.global.t('checkups.unknownCheckupType'))
    return
  }
  
  proxy.$router.push({
    path: routePath, 
    query: { USER: userId, ARCHIVE: archiveId }
  })
}

</script>

<style scoped>
.report-container {
  padding: 20px;
  display: flex;
  gap: 20px;
  max-width: 100% !important;
  width: 100% !important;
}

.latest-details, .trend-chart {
  flex: 1;
  background: #fff;
  border-radius: 8px;
  padding: 20px 20px 0px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

h4 {
  margin: 0 0 20px 0;
  color: #303133;
  font-size: 16px;
}

.details-descriptions {
  margin-bottom: 20px;
}

.latest-details-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
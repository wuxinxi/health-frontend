<template>
  <div class="blood-oxygen-report">
    <div class="report-container">
      <!-- 左侧：最近一次体检详情 -->
      <div class="latest-details">
        <h4>最近一次体检详情</h4>
        <div class="details-content">
          <div class="detail-item">
            <span class="label">测量时间：</span>
            <span class="value">{{ latestData.measuredAt }}</span>
          </div>
          <div class="detail-item">
            <span class="label">血氧浓度：</span>
            <span class="value">{{ latestData.bloodOxygenSaturation }}%</span>
          </div>
          <div class="detail-item">
            <span class="label">心率：</span>
            <span class="value">{{ latestData.heartRate }} bpm</span>
          </div>
          <div class="detail-item ai-suggestion">
            <span class="label">AI建议：</span>
            <div class="value scrollable">{{ latestData.aiSuggestion }}</div>
          </div>
        </div>
      </div>
      
      <!-- 右侧：历史趋势 -->
      <div class="trend-chart">
        <h4>历史趋势</h4>
          <TrendCard :chart-data="chartData" />
      </div>
    </div>
  </div>
</template>

<script setup>
import TrendCard from '@/components/HealthDetail/TrendCard.vue';
import i18n from '@/language';
import { computed } from 'vue';

const props = defineProps({
  data: {
    type: Array,
    default: () => [],
  },
});

const latestData = computed(() => {
  return props.data[props.data.length - 1] || {};
});

const chartData = reactive({
  labels: [],
  datasets: [
    {
      label: i18n.global.t('views.spo2.indicators.bloodOxygenSaturation'),
      data: [],
      borderColor: '#FF6384'
    },
    {
      label: i18n.global.t('views.spo2.indicators.heartRate'),
      data: [],
      borderColor: '#36A2EB'
    }
  ]
});

onMounted(() => {
  const spo2List = props.data;
  chartData.labels = spo2List.map(item => item.measuredAt);
  chartData.datasets[0].data = spo2List.map(item => item.bloodOxygenSaturation);
  chartData.datasets[1].data = spo2List.map(item => item.heartRate);
});
</script>

<style scoped>
.blood-oxygen-report {
  padding: 20px;
}

.report-container {
  display: flex;
  gap: 20px;
}

.latest-details, .trend-chart {
  flex: 1;
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

h4 {
  margin: 0 0 20px 0;
  color: #303133;
  font-size: 16px;
}

.details-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.detail-item {
  display: flex;
  gap: 10px;
}

.detail-item .label {
  color: #606266;
  min-width: 80px;
}

.detail-item .value {
  color: #303133;
  font-weight: 500;
}

.ai-suggestion {
  flex-direction: column;
}

.ai-suggestion .value {
  margin-top: 8px;
  padding: 12px;
  background: #f5f7fa;
  border-radius: 4px;
  max-height: 240px;
  overflow-y: auto;
}

</style>
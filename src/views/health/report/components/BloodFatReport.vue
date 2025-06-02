<template>
  <div class="blood-fat-report">
    <div class="report-container">
      <!-- 左侧：最近一次体检详情 -->
      <div class="latest-details">
        <h4>最近一次体检详情</h4>
        <div class="details-content">
          <div class="detail-item">
            <span class="label">测量时间：</span>
            <span class="value">{{ latestData.measured_at }}</span>
          </div>
          <div class="detail-item">
            <span class="label">胆固醇：</span>
            <span class="value">{{ latestData.cholesterol }} mmol/L</span>
          </div>
          <div class="detail-item">
            <span class="label">HDL：</span>
            <span class="value">{{ latestData.hdl }} mmol/L</span>
          </div>
          <div class="detail-item">
            <span class="label">LDL：</span>
            <span class="value">{{ latestData.ldl }} mmol/L</span>
          </div>
          <div class="detail-item">
            <span class="label">甘油三酯：</span>
            <span class="value">{{ latestData.trig }} mmol/L</span>
          </div>
          <div class="detail-item ai-suggestion">
            <span class="label">AI建议：</span>
            <div class="value scrollable">{{ latestData.ai_suggestion }}</div>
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
import { computed, onMounted } from 'vue';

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
      label: i18n.global.t('views.bf.indicators.cholesterol'),
      data: [],
      borderColor: '#FF6384'
    },
    {
      label: i18n.global.t('views.bf.indicators.hdl'),
      data: [],
      borderColor: '#36A2EB'
    },
    {
      label: i18n.global.t('views.bf.indicators.ldl'),
      data: [],
      borderColor: '#4BC0C0'
    },
    {
      label: i18n.global.t('views.bf.indicators.trig'),
      data: [],
      borderColor: '#FF9F40'
    }
  ]
});

onMounted(() => {
  const lipidsList = props.data;
  chartData.labels = lipidsList.map(item => item.measured_at);
  chartData.datasets[0].data = lipidsList.map(item => item.cholesterol);
  chartData.datasets[1].data = lipidsList.map(item => item.hdl);
  chartData.datasets[2].data = lipidsList.map(item => item.ldl);
  chartData.datasets[3].data = lipidsList.map(item => item.trig);
});
</script>

<style scoped>
.blood-fat-report {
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
  max-height: 170px;
  overflow-y: auto;
}

</style>
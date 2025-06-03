<template>
  <div class="blood-fat-report">
    <div class="report-container">
      <!-- 左侧：最近一次体检详情 -->
      <div class="latest-details">
        <h4>最近一次体检详情</h4>
        <el-descriptions :column="1" border class="details-descriptions">
          <el-descriptions-item label="测量时间">{{ latestData.measured_at }}</el-descriptions-item>
          <el-descriptions-item label="胆固醇">{{ latestData.cholesterol }} mmol/L</el-descriptions-item>
          <el-descriptions-item label="HDL">{{ latestData.hdl }} mmol/L</el-descriptions-item>
          <el-descriptions-item label="LDL">{{ latestData.ldl }} mmol/L</el-descriptions-item>
          <el-descriptions-item label="甘油三酯">{{ latestData.trig }} mmol/L</el-descriptions-item>
        </el-descriptions>
        <AiSuggestionViewer :aiSuggestion="latestData.aiSuggestion" maxHeight="130px" />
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
import { ElDescriptions, ElDescriptionsItem } from 'element-plus';
import TrendCard from '@/components/HealthDetail/TrendCard';
import AiSuggestionViewer from '@/components/HealthDetail/AiSuggestionViewer';
import i18n from '@/language';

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

</style>
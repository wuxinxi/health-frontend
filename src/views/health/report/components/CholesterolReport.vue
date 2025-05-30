<template>
  <div class="cholesterol-report">
    <h3>胆固醇报告</h3>
    <el-table :data="data" style="width: 100%">
      <el-table-column prop="measured_at" label="测量时间" width="180"></el-table-column>
      <el-table-column prop="cholesterol" label="胆固醇"></el-table-column>
      <el-table-column prop="ai_suggestion" label="AI建议"></el-table-column>
    </el-table>
    <div class="chart-container">
      <h4>历史趋势</h4>
      <div ref="cholesterolChart" style="width: 100%; height: 300px;"></div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import * as echarts from 'echarts';

const props = defineProps({
  data: {
    type: Object,
    default: () => ({}),
  },
});

const cholesterolChart = ref(null);
let chartInstance = null;

const initChart = () => {
  if (cholesterolChart.value) {
    chartInstance = echarts.init(cholesterolChart.value);
    updateChart();
  }
};

const updateChart = () => {
  if (!chartInstance) return;

  const dates = props.data.map(item => item.measured_at.split(' ')[0]);
  const cholesterolData = props.data.map(item => item.cholesterol);

  const option = {
    tooltip: {
      trigger: 'axis',
    },
    legend: {
      data: ['胆固醇'],
    },
    xAxis: {
      type: 'category',
      data: dates,
    },
    yAxis: {
      type: 'value',
    },
    series: [
      {
        name: '胆固醇',
        type: 'line',
        data: cholesterolData,
      },
    ],
  };
  chartInstance.setOption(option);
};

onMounted(() => {
  initChart();
});

watch(() => props.data, () => {
  updateChart();
}, { deep: true });

</script>

<style scoped>
.cholesterol-report {
  padding: 20px;
}
.chart-container {
  margin-top: 20px;
}
</style>
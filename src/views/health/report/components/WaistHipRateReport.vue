<template>
  <div class="waist-hip-rate-report">
    <h3>腰臀比报告</h3>
    <el-table :data="data" style="width: 100%">
      <el-table-column prop="measured_at" label="测量时间" width="180"></el-table-column>
      <el-table-column prop="waist_line" label="腰围"></el-table-column>
      <el-table-column prop="hip_line" label="臀围"></el-table-column>
      <el-table-column prop="ratio" label="腰臀比"></el-table-column>
      <el-table-column prop="ai_suggestion" label="AI建议"></el-table-column>
    </el-table>
    <div class="chart-container">
      <h4>历史趋势</h4>
      <div ref="waistHipRateChart" style="width: 100%; height: 300px;"></div>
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

const waistHipRateChart = ref(null);
let chartInstance = null;

const initChart = () => {
  if (waistHipRateChart.value) {
    chartInstance = echarts.init(waistHipRateChart.value);
    updateChart();
  }
};

const updateChart = () => {
  if (!chartInstance) return;

  const dates = props.data.map(item => item.measured_at.split(' ')[0]);
  const ratioData = props.data.map(item => parseFloat(item.ratio));

  const option = {
    tooltip: {
      trigger: 'axis',
    },
    legend: {
      data: ['腰臀比'],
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
        name: '腰臀比',
        type: 'line',
        data: ratioData,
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
.waist-hip-rate-report {
  padding: 20px;
}
.chart-container {
  margin-top: 20px;
}
</style>
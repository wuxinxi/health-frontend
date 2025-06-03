<template>
  <div class="blood-pressure-report">
    <h3>血压报告</h3>
    <el-table :data="data" style="width: 100%">
      <el-table-column prop="measured_at" label="测量时间" width="180"></el-table-column>
      <el-table-column prop="systolic_pressure" label="收缩压"></el-table-column>
      <el-table-column prop="diastolic_pressure" label="舒张压"></el-table-column>
      <el-table-column prop="heart_rate" label="心率"></el-table-column>
      <el-table-column prop="ai_suggestion" label="AI建议"></el-table-column>
    </el-table>
    <div class="chart-container">
      <h4>历史趋势</h4>
      <div ref="bloodPressureChart" style="width: 100%; height: 300px;"></div>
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

const bloodPressureChart = ref(null);
let chartInstance = null;

const initChart = () => {
  if (bloodPressureChart.value) {
    chartInstance = echarts.init(bloodPressureChart.value);
    updateChart();
  }
};

const updateChart = () => {
  if (!chartInstance) return;

  const dates = props.data.map(item => item.measured_at.split(' ')[0]);
  const systolicPressureData = props.data.map(item => item.systolic_pressure);
  const diastolicPressureData = props.data.map(item => item.diastolic_pressure);
  const heartRateData = props.data.map(item => item.heart_rate);

  const option = {
    tooltip: {
      trigger: 'axis',
    },
    legend: {
      data: ['收缩压', '舒张压', '心率'],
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
        name: '收缩压',
        type: 'line',
        data: systolicPressureData,
      },
      {
        name: '舒张压',
        type: 'line',
        data: diastolicPressureData,
      },
      {
        name: '心率',
        type: 'line',
        data: heartRateData,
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
.blood-pressure-report {
  padding: 20px;
}
.chart-container {
  margin-top: 20px;
}
</style>
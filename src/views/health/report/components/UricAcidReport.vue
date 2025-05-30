<template>
  <div class="uric-acid-report">
    <h3>尿酸报告</h3>
    <el-table :data="data" style="width: 100%">
      <el-table-column prop="measured_at" label="测量时间" width="180"></el-table-column>
      <el-table-column prop="ua" label="尿酸"></el-table-column>
      <el-table-column prop="ai_suggestion" label="AI建议"></el-table-column>
    </el-table>
    <div class="chart-container">
      <h4>历史趋势</h4>
      <div ref="uricAcidChart" style="width: 100%; height: 300px;"></div>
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

const uricAcidChart = ref(null);
let chartInstance = null;

const initChart = () => {
  if (uricAcidChart.value) {
    chartInstance = echarts.init(uricAcidChart.value);
    updateChart();
  }
};

const updateChart = () => {
  if (!chartInstance) return;

  const dates = props.data.map(item => item.measured_at.split(' ')[0]);
  const uaData = props.data.map(item => item.ua);

  const option = {
    tooltip: {
      trigger: 'axis',
    },
    legend: {
      data: ['尿酸'],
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
        name: '尿酸',
        type: 'line',
        data: uaData,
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
.uric-acid-report {
  padding: 20px;
}
.chart-container {
  margin-top: 20px;
}
</style>
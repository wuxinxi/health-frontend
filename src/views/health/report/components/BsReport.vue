<template>
  <div class="blood-sugar-report">
    <h3>血糖报告</h3>
    <el-table :data="data" style="width: 100%">
      <el-table-column prop="measured_at" label="测量时间" width="180"></el-table-column>
      <el-table-column prop="bs" label="血糖"></el-table-column>
      <el-table-column prop="ai_suggestion" label="AI建议"></el-table-column>
    </el-table>
    <div class="chart-container">
      <h4>历史趋势</h4>
      <div ref="bloodSugarChart" style="width: 100%; height: 300px;"></div>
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

const bloodSugarChart = ref(null);
let chartInstance = null;

const initChart = () => {
  if (bloodSugarChart.value) {
    chartInstance = echarts.init(bloodSugarChart.value);
    updateChart();
  }
};

const updateChart = () => {
  if (!chartInstance) return;

  const dates = props.data.map(item => item.measured_at.split(' ')[0]);
  const bsData = props.data.map(item => item.bs);

  const option = {
    tooltip: {
      trigger: 'axis',
    },
    legend: {
      data: ['血糖'],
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
        name: '血糖',
        type: 'line',
        data: bsData,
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
.blood-sugar-report {
  padding: 20px;
}
.chart-container {
  margin-top: 20px;
}
</style>
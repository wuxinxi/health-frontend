<template>
  <div class="hemoglobin-report">
    <h3>血红蛋白报告</h3>
    <el-table :data="data" style="width: 100%">
      <el-table-column prop="measured_at" label="测量时间" width="180"></el-table-column>
      <el-table-column prop="hb" label="血红蛋白 (Hb)"></el-table-column>
      <el-table-column prop="hct" label="红细胞比容 (Hct)"></el-table-column>
      <el-table-column prop="ai_suggestion" label="AI建议"></el-table-column>
    </el-table>
    <div class="chart-container">
      <h4>历史趋势</h4>
      <div ref="hemoglobinChart" style="width: 100%; height: 300px;"></div>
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

const hemoglobinChart = ref(null);
let chartInstance = null;

const initChart = () => {
  if (hemoglobinChart.value) {
    chartInstance = echarts.init(hemoglobinChart.value);
    updateChart();
  }
};

const updateChart = () => {
  if (!chartInstance) return;

  const dates = props.data.map(item => item.measured_at.split(' ')[0]);
  const hbData = props.data.map(item => item.hb);
  const hctData = props.data.map(item => item.hct);

  const option = {
    tooltip: {
      trigger: 'axis',
    },
    legend: {
      data: ['血红蛋白 (Hb)', '红细胞比容 (Hct)'],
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
        name: '血红蛋白 (Hb)',
        type: 'line',
        data: hbData,
      },
      {
        name: '红细胞比容 (Hct)',
        type: 'line',
        data: hctData,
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
.hemoglobin-report {
  padding: 20px;
}
.chart-container {
  margin-top: 20px;
}
</style>
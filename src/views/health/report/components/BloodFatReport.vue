<template>
  <div class="blood-fat-report">
    <h3>血脂报告</h3>
    <el-table :data="data" style="width: 100%">
      <el-table-column prop="measured_at" label="测量时间" width="180"></el-table-column>
      <el-table-column prop="cholesterol" label="胆固醇"></el-table-column>
      <el-table-column prop="hdl" label="HDL"></el-table-column>
      <el-table-column prop="ldl" label="LDL"></el-table-column>
      <el-table-column prop="trig" label="甘油三酯"></el-table-column>
      <el-table-column prop="ai_suggestion" label="AI建议"></el-table-column>
    </el-table>
    <div class="chart-container">
      <h4>历史趋势</h4>
      <div ref="bloodFatChart" style="width: 100%; height: 300px;"></div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import * as echarts from 'echarts';

const props = defineProps({
  data: {
    type: Array,
    default: () => [],
  },
});

const bloodFatChart = ref(null);
let chartInstance = null;

const initChart = () => {
  if (bloodFatChart.value) {
    chartInstance = echarts.init(bloodFatChart.value);
    updateChart();
  }
};

const updateChart = () => {
  if (!chartInstance) return;

  const dates = props.data.map(item => item.measured_at.split(' ')[0]);
  const cholesterolData = props.data.map(item => item.cholesterol);
  const hdlData = props.data.map(item => item.hdl);
  const ldlData = props.data.map(item => item.ldl);
  const trigData = props.data.map(item => item.trig);

  const option = {
    tooltip: {
      trigger: 'axis',
    },
    legend: {
      data: ['胆固醇', 'HDL', 'LDL', '甘油三酯'],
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
      {
        name: 'HDL',
        type: 'line',
        data: hdlData,
      },
      {
        name: 'LDL',
        type: 'line',
        data: ldlData,
      },
      {
        name: '甘油三酯',
        type: 'line',
        data: trigData,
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
.blood-fat-report {
  padding: 20px;
}
.chart-container {
  margin-top: 20px;
}
</style>
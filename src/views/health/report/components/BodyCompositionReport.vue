<template>
  <div class="body-composition-report">
    <h3>人体成分报告</h3>
    <el-table :data="data" style="width: 100%">
      <el-table-column prop="measured_at" label="测量时间" width="180"></el-table-column>
      <el-table-column prop="height" label="身高"></el-table-column>
      <el-table-column prop="weight" label="体重"></el-table-column>
      <el-table-column prop="bmi" label="BMI"></el-table-column>
      <el-table-column prop="body_fat" label="总体脂肪百分比"></el-table-column>
      <el-table-column prop="muscle" label="肌肉量"></el-table-column>
      <el-table-column prop="water" label="体内水分含量"></el-table-column>
      <el-table-column prop="bone" label="骨量"></el-table-column>
      <el-table-column prop="visfat" label="内脏脂肪等级"></el-table-column>
      <el-table-column prop="ai_suggestion" label="AI建议"></el-table-column>
    </el-table>
    <div class="chart-container">
      <h4>历史趋势 (体重, BMI, 脂肪, 肌肉)</h4>
      <div ref="bodyCompositionChart" style="width: 100%; height: 300px;"></div>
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

const bodyCompositionChart = ref(null);
let chartInstance = null;

const initChart = () => {
  if (bodyCompositionChart.value) {
    chartInstance = echarts.init(bodyCompositionChart.value);
    updateChart();
  }
};

const updateChart = () => {
  if (!chartInstance) return;

  const dates = props.data.map(item => item.measured_at);
  const weightData = props.data.map(item => item.weight);
  const bmiData = props.data.map(item => item.bmi);
  const bodyFatData = props.data.map(item => item.body_fat);
  const muscleData = props.data.map(item => item.muscle);

  const option = {
    tooltip: {
      trigger: 'axis',
    },
    legend: {
      data: ['体重', 'BMI', '总体脂肪百分比', '肌肉量'],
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
        name: '体重',
        type: 'line',
        data: weightData,
      },
      {
        name: 'BMI',
        type: 'line',
        data: bmiData,
      },
      {
        name: '总体脂肪百分比',
        type: 'line',
        data: bodyFatData,
      },
      {
        name: '肌肉量',
        type: 'line',
        data: muscleData,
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
.body-composition-report {
  padding: 20px;
}
.chart-container {
  margin-top: 20px;
}
</style>
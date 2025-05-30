<template>
  <div class="urine-report">
    <h3>尿常规报告</h3>
    <el-table :data="data" style="width: 100%">
      <el-table-column prop="measured_at" label="测量时间" width="180"></el-table-column>
      <el-table-column prop="bil" label="胆红素"></el-table-column>
      <el-table-column prop="bld" label="尿潜血"></el-table-column>
      <el-table-column prop="glu" label="葡萄糖"></el-table-column>
      <el-table-column prop="ket" label="尿酮体"></el-table-column>
      <el-table-column prop="leu" label="白细胞"></el-table-column>
      <el-table-column prop="nit" label="亚硝酸盐"></el-table-column>
      <el-table-column prop="ph" label="PH"></el-table-column>
      <el-table-column prop="pro" label="尿蛋白"></el-table-column>
      <el-table-column prop="sg" label="比重"></el-table-column>
      <el-table-column prop="uro" label="尿胆原"></el-table-column>
      <el-table-column prop="vc" label="维生素 C"></el-table-column>
      <el-table-column prop="ai_suggestion" label="AI建议"></el-table-column>
    </el-table>
    <div class="chart-container">
      <h4>历史趋势 (部分指标)</h4>
      <div ref="urineChart" style="width: 100%; height: 300px;"></div>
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

const urineChart = ref(null);
let chartInstance = null;

const initChart = () => {
  if (urineChart.value) {
    chartInstance = echarts.init(urineChart.value);
    updateChart();
  }
};

const updateChart = () => {
  if (!chartInstance) return;

  const dates = props.data.map(item => item.measured_at.split(' ')[0]);
  // For simplicity, only charting PH and SG as they are numerical.
  // Other string-based results are harder to chart meaningfully without further processing.
  const phData = props.data.map(item => parseFloat(item.ph));
  const sgData = props.data.map(item => parseFloat(item.sg));

  const option = {
    tooltip: {
      trigger: 'axis',
    },
    legend: {
      data: ['PH', '比重'],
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
        name: 'PH',
        type: 'line',
        data: phData,
      },
      {
        name: '比重',
        type: 'line',
        data: sgData,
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
.urine-report {
  padding: 20px;
}
.chart-container {
  margin-top: 20px;
}
</style>
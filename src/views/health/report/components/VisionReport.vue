<template>
  <div class="vision-report">
    <h3>视力报告</h3>
    <el-table :data="data" style="width: 100%">
      <el-table-column prop="measured_at" label="测量时间" width="180"></el-table-column>
      <el-table-column prop="eleft" label="左眼视力"></el-table-column>
      <el-table-column prop="eright" label="右眼视力"></el-table-column>
      <el-table-column prop="qjs_left" label="左眼球镜 S"></el-table-column>
      <el-table-column prop="qjs_right" label="右眼球镜 S"></el-table-column>
      <el-table-column prop="zda_left" label="左眼轴度 A"></el-table-column>
      <el-table-column prop="zda_right" label="右眼轴度 A"></el-table-column>
      <el-table-column prop="zjc_left" label="左眼柱镜 C"></el-table-column>
      <el-table-column prop="zjc_right" label="右眼柱镜 C"></el-table-column>
      <el-table-column prop="ai_suggestion" label="AI建议"></el-table-column>
    </el-table>
    <div class="chart-container">
      <h4>历史趋势 (视力)</h4>
      <div ref="visionChart" style="width: 100%; height: 300px;"></div>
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

const visionChart = ref(null);
let chartInstance = null;

const initChart = () => {
  if (visionChart.value) {
    chartInstance = echarts.init(visionChart.value);
    updateChart();
  }
};

const updateChart = () => {
  if (!chartInstance) return;

  const dates = props.data.map(item => item.measured_at.split(' ')[0]);
  const eleftData = props.data.map(item => parseFloat(item.eleft));
  const erightData = props.data.map(item => parseFloat(item.eright));

  const option = {
    tooltip: {
      trigger: 'axis',
    },
    legend: {
      data: ['左眼视力', '右眼视力'],
    },
    xAxis: {
      type: 'category',
      data: dates,
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: 5.5,
    },
    series: [
      {
        name: '左眼视力',
        type: 'line',
        data: eleftData,
      },
      {
        name: '右眼视力',
        type: 'line',
        data: erightData,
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
.vision-report {
  padding: 20px;
}
.chart-container {
  margin-top: 20px;
}
</style>
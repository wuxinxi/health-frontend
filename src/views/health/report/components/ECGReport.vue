<template>
  <div class="ecg-report">
    <h3>心电图报告</h3>
    <el-table :data="data" style="width: 100%">
      <el-table-column prop="measured_at" label="测量时间" width="180"></el-table-column>
      <el-table-column prop="HR" label="心率 (HR)"></el-table-column>
      <el-table-column prop="PR" label="PR 间期"></el-table-column>
      <el-table-column prop="QRS" label="QRS 间期"></el-table-column>
      <el-table-column prop="QT" label="QT 间期"></el-table-column>
      <el-table-column prop="QTc" label="校正后的 QT 间期"></el-table-column>
      <el-table-column prop="Pd" label="P 波持续时间"></el-table-column>
      <el-table-column prop="RV5" label="RV5 导联电压"></el-table-column>
      <el-table-column prop="RV6" label="RV6 导联电压"></el-table-column>
      <el-table-column prop="SV1" label="SV1 导联电压"></el-table-column>
      <el-table-column prop="SV2" label="SV2 导联电压"></el-table-column>
      <el-table-column prop="PAxis" label="P 波轴"></el-table-column>
      <el-table-column prop="QRSAxis" label="QRS 波轴"></el-table-column>
      <el-table-column prop="TAxis" label="T 波轴"></el-table-column>
      <el-table-column prop="RESULT" label="心电图结果描述"></el-table-column>
      <el-table-column prop="filePath" label="文件路径"></el-table-column>
      <el-table-column prop="ai_suggestion" label="AI建议"></el-table-column>
    </el-table>
    <div class="chart-container">
      <h4>历史趋势 (心率, PR, QRS, QT)</h4>
      <div ref="ecgChart" style="width: 100%; height: 300px;"></div>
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

const ecgChart = ref(null);
let chartInstance = null;

const initChart = () => {
  if (ecgChart.value) {
    chartInstance = echarts.init(ecgChart.value);
    updateChart();
  }
};

const updateChart = () => {
  if (!chartInstance) return;

  const dates = props.data.map(item => item.measured_at.split(' ')[0]);
  const hrData = props.data.map(item => item.HR);
  const prData = props.data.map(item => item.PR);
  const qrsData = props.data.map(item => item.QRS);
  const qtData = props.data.map(item => item.QT);

  const option = {
    tooltip: {
      trigger: 'axis',
    },
    legend: {
      data: ['心率 (HR)', 'PR 间期', 'QRS 间期', 'QT 间期'],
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
        name: '心率 (HR)',
        type: 'line',
        data: hrData,
      },
      {
        name: 'PR 间期',
        type: 'line',
        data: prData,
      },
      {
        name: 'QRS 间期',
        type: 'line',
        data: qrsData,
      },
      {
        name: 'QT 间期',
        type: 'line',
        data: qtData,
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
.ecg-report {
  padding: 20px;
}
.chart-container {
  margin-top: 20px;
}
</style>
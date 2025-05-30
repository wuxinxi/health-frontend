<template>
  <div class="blood-oxygen-report">
    <h3>血氧报告</h3>
    <el-table :data="data" style="width: 100%">
      <el-table-column prop="measured_at" label="测量时间" width="180"></el-table-column>
      <el-table-column prop="blood_oxygen_saturation" label="血氧浓度"></el-table-column>
      <el-table-column prop="heart_rate" label="心率"></el-table-column>
      <el-table-column prop="ai_suggestion" label="AI建议"></el-table-column>
    </el-table>
    <div class="chart-container">
      <h4>历史趋势</h4>
      <div ref="bloodOxygenChart" style="width: 100%; height: 300px;"></div>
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

const bloodOxygenChart = ref(null);
let chartInstance = null;

const initChart = () => {
  if (bloodOxygenChart.value) {
    chartInstance = echarts.init(bloodOxygenChart.value);
    updateChart();
  }
};

const updateChart = () => {
  if (!chartInstance) return;

  const dates = props.data.map(item => item.measured_at.split(' ')[0]);
  const bloodOxygenSaturationData = props.data.map(item => item.blood_oxygen_saturation);
  const heartRateData = props.data.map(item => item.heart_rate);

  const option = {
    tooltip: {
      trigger: 'axis',
    },
    legend: {
      data: ['血氧浓度', '心率'],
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
        name: '血氧浓度',
        type: 'line',
        data: bloodOxygenSaturationData,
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
.blood-oxygen-report {
  padding: 20px;
}
.chart-container {
  margin-top: 20px;
}
</style>
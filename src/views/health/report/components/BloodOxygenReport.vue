<template>
  <div class="blood-oxygen-report">
    <h3>血氧报告</h3>
    <el-table :data="data" style="width: 100%">
      <el-table-column prop="measuredAt" label="测量时间" width="180"></el-table-column>
      <el-table-column prop="bloodOxygenSaturation" label="血氧浓度"></el-table-column>
      <el-table-column prop="heartRate" label="心率"></el-table-column>
      <el-table-column prop="aiSuggestion" label="AI建议"></el-table-column>
    </el-table>
    <div class="chart-container">
      <TrendCard :chart-data="chartData" />
    </div>
  </div>
</template>

<script setup>
import TrendCard from '@/components/HealthDetail/TrendCard.vue'
import i18n from '@/language';

const props = defineProps({
  data: {
    type: Object,
    default: () => ({}),
  },
});
const chartData = reactive({
  labels: [],
  datasets: [
    {
      label: i18n.global.t('views.spo2.indicators.bloodOxygenSaturation'),
      data: [],
      borderColor: '#FF6384'
    },
    {
      label: i18n.global.t('views.spo2.indicators.heartRate'),
      data: [],
      borderColor: '#36A2EB'
    }
  ]
});

onMounted(() => {
  const spo2List = props.data
  chartData.labels = spo2List.map(item => item.measuredAt)
    // 更新两个指标的历史数据
    chartData.datasets[0].data = spo2List.map(item => item.bloodOxygenSaturation)
    chartData.datasets[1].data = spo2List.map(item => item.heartRate)
});

</script>

<style scoped>
.blood-oxygen-report {
  padding: 20px;
}
.chart-container {
  margin-top: 20px;
}
</style>
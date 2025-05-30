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
      <TrendCard :chart-data="chartData" />
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue';
import TrendCard from '@/components/HealthDetail/TrendCard.vue'
import i18n from '@/language';

const props = defineProps({
  data: {
    type: Array,
    default: () => [],
  },
});

const chartData = reactive({
  labels: [],
  datasets: [
    {
      label: i18n.global.t('views.bf.indicators.cholesterol'),
      data: [],
      borderColor: '#FF6384'
    },
    {
      label: i18n.global.t('views.bf.indicators.hdl'),
      data: [],
      borderColor: '#36A2EB'
    },
    {
      label: i18n.global.t('views.bf.indicators.ldl'),
      data: [],
      borderColor: '#4BC0C0'
    },
    {
      label: i18n.global.t('views.bf.indicators.trig'),
      data: [],
      borderColor: '#FF9F40'
    }
  ]
})

onMounted(() => {
  const lipidsList = props.data
  chartData.labels = lipidsList.map(item => item.measuredAt)
  chartData.datasets[0].data = lipidsList.map(item => item.cholesterol)
  chartData.datasets[1].data = lipidsList.map(item => item.hdl)
  chartData.datasets[2].data = lipidsList.map(item => item.ldl)
  chartData.datasets[3].data = lipidsList.map(item => item.trig)
});

</script>

<style scoped>
.blood-fat-report {
  padding: 20px;
}
.chart-container {
  margin-top: 20px;
}
</style>
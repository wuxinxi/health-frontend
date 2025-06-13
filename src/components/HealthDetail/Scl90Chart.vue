<template>
  <el-card class="scl90-chart" :header="$t('views.scl90.resultAnalysisDiagram')">
    <div ref="chartRef" style="width: 100%; height: 350px;"></div>
  </el-card>
</template>

<script setup name="Scl90Chart">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import * as echarts from 'echarts'
import i18n from '@/language'

const props = defineProps({
  data: {
    type: Object,
    required: true
  },
})

const referenceData = [1.85, 2.2, 2.16, 2.09, 1.82, 2.04, 1.64, 2, 1.71, 2.27]
const chartLabels = [i18n.global.t('views.scl90.somatization'), i18n.global.t('views.scl90.obsessiveCompulsive'), i18n.global.t('views.scl90.interpersonalSensitivity'), i18n.global.t('views.scl90.depression'), i18n.global.t('views.scl90.anxiety'), i18n.global.t('views.scl90.hostility'), i18n.global.t('views.scl90.phobicAnxiety'), i18n.global.t('views.scl90.paranoidIdeation'), i18n.global.t('views.scl90.psychoticism'), i18n.global.t('common.other'),]

const chartRef = ref(null)
let chartInstance = null

function initChart() {
  const option = {
    tooltip: { trigger: 'axis' },
    legend: {
      data: [i18n.global.t('views.scl90.referenceValue'), i18n.global.t('views.scl90.yourScore')],
      top: 10
    },
    grid: { left: 40, right: 20, bottom: 40, top: 50 },
    xAxis: {
      type: 'category',
      data: chartLabels,
      axisLabel: { interval: 0 }
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: 2.5,
      splitLine: { lineStyle: { type: 'dashed' } }
    },
    series: [
      {
        name: i18n.global.t('views.scl90.referenceValue'),
        type: 'line',
        data: referenceData,
        color: '#e74c3c',
        label: {
          show: true,
          position: 'top',
          formatter: v => v.value
        },
        lineStyle: { width: 2 },
        symbol: 'circle',
        symbolSize: 8
      },
      {
        name: i18n.global.t('views.scl90.yourScore'),
        type: 'line',
        data: props.data,
        color: '#3498db',
        label: {
          show: true,
          position: 'bottom',
          formatter: v => v.value
        },
        lineStyle: { width: 2 },
        symbol: 'diamond',
        symbolSize: 8
      }
    ]
  }
  if (chartInstance) {
    chartInstance.dispose()
  }
  chartInstance = echarts.init(chartRef.value)
  chartInstance.setOption(option)
}

onMounted(() => {
  initChart()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  if (chartInstance) {
    chartInstance.dispose()
  }
  window.removeEventListener('resize', handleResize)
})

const handleResize = () => {
  chartInstance && chartInstance.resize()
}

watch(() => props.data.factorScores, () => {
  initChart()
}, { deep: true })
</script>

<style scoped>
.scl90-chart {
  margin-bottom: 24px;
}
</style>
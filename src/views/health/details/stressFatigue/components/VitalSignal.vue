<template>
  <div class="rppg-card vital-card">
    <div class="card-header">VITAL SIGNAL</div>
    <div class="card-title">心率参考</div>
    
    <div class="chart-container" ref="chartRef"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, onUnmounted } from 'vue'
import * as echarts from 'echarts'

const props = defineProps({
  heartRate: {
    type: Number,
    default: null
  }
})

const chartRef = ref(null)
let chartInstance = null

const heartRateValue = () => {
  const value = Number(props.heartRate)
  return props.heartRate !== null && props.heartRate !== undefined && Number.isFinite(value) ? value : null
}

const renderChart = () => {
  if (!chartRef.value) return
  if (!chartInstance) chartInstance = echarts.init(chartRef.value)
  const value = heartRateValue()
  
  const option = {
    series: [
      {
        type: 'gauge',
        startAngle: 210,
        endAngle: -30,
        min: 40,
        max: 120,
        radius: '90%',
        itemStyle: {
          color: '#00A1C6'
        },
        progress: {
          show: value !== null,
          width: 12
        },
        pointer: {
          show: false
        },
        axisLine: {
          lineStyle: {
            width: 12,
            color: [[1, '#E6F3F5']] // light background track
          }
        },
        axisTick: { show: false },
        splitLine: { show: false },
        axisLabel: { show: false },
        detail: {
          valueAnimation: true,
          formatter: function () {
            return `{value|${value === null ? '—' : value.toFixed(1)}}\n{unit|BPM}`
          },
          rich: {
            value: {
              fontSize: 48,
              fontWeight: 'normal',
              color: '#303133',
              padding: [0, 0, 10, 0]
            },
            unit: {
              fontSize: 16,
              color: '#0088A8',
              fontWeight: 'bold'
            }
          },
          offsetCenter: [0, '0%']
        },
        data: [{ value: value ?? 40 }]
      }
    ]
  }
  
  chartInstance.setOption(option)
}

watch(() => props.heartRate, renderChart)

const handleResize = () => {
  chartInstance && chartInstance.resize()
}

onMounted(() => {
  renderChart()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  chartInstance && chartInstance.dispose()
})
</script>

<style lang="scss" scoped>
.vital-card {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.chart-container {
  flex: 1;
  width: 100%;
  min-height: 200px;
}
</style>

<template>
  <div class="rppg-card hr-line-card">
    <div class="card-header">HEART RATE / TIME</div>
    
    <div v-if="hasData" class="chart-container" ref="chartRef"></div>
    <el-empty v-else description="暂无可用心率趋势" :image-size="70" />
  </div>
</template>

<script setup>
import { computed, ref, onMounted, watch, onUnmounted } from 'vue'
import * as echarts from 'echarts'

const props = defineProps({
  hrSeries: {
    type: Array,
    default: () => []
  }
})

const chartRef = ref(null)
let chartInstance = null
const points = computed(() => props.hrSeries.map((item, index) => {
  const rawValue = typeof item === 'object' && item !== null ? item.value : item
  const rawOffset = typeof item === 'object' && item !== null ? item.offsetSec : null
  const value = rawValue === null || rawValue === undefined || rawValue === '' ? null : Number(rawValue)
  const offset = rawOffset === null || rawOffset === undefined || rawOffset === '' ? null : Number(rawOffset)
  return {
    value: Number.isFinite(value) ? value : null,
    label: Number.isFinite(offset) ? `${offset.toFixed(0)} s` : `${index + 1}`
  }
}))
const hasData = computed(() => points.value.some(point => point.value !== null))

const renderChart = () => {
  if (!chartRef.value) return
  if (!chartInstance) chartInstance = echarts.init(chartRef.value)
  
  const option = {
    grid: {
      left: '10%',
      right: '5%',
      bottom: '15%',
      top: '10%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: points.value.map(point => point.label),
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: {
        color: '#909399',
        fontSize: 12
      }
    },
    yAxis: {
      type: 'value',
      scale: true,
      splitLine: {
        lineStyle: {
          type: 'dashed',
          color: '#E4E7ED'
        }
      },
      axisLabel: {
        color: '#909399',
        fontSize: 12
      }
    },
    series: [
      {
        data: points.value.map(point => point.value),
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        itemStyle: {
          color: '#00A1C6'
        },
        lineStyle: {
          width: 3,
          color: '#00A1C6'
        }
      }
    ]
  }
  
  chartInstance.setOption(option)
}

watch(points, renderChart, { deep: true, flush: 'post' })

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
.hr-line-card {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.chart-container {
  flex: 1;
  width: 100%;
  min-height: 250px;
}
</style>

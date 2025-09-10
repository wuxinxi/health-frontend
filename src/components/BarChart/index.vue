<template>
  <div ref="chartRef" style="width: 100%; height: 300px;"></div>
</template>

<script setup>
import * as echarts from 'echarts'
import { onMounted, onUnmounted, ref, watch } from 'vue'

const props = defineProps({
  data: {
    type: Object,
    required: true
  }
})

const chartRef = ref(null)
let chartInstance = null

const initChart = () => {
  const containerWidth = chartRef.value?.clientWidth || 0
  const barWidthPx = 15
  const seriesCount = Array.isArray(props.data.datasets) ? props.data.datasets.length : 1
  const totalCategories = Array.isArray(props.data.labels) ? props.data.labels.length : 0
  // 估算每个类别在水平方向占用的像素（考虑组内间距系数）
  const perCategoryWidth = Math.max(1, seriesCount * barWidthPx * 1.6)
  // 计算一次能展示的分类数量，至少为1
  const visibleCount = containerWidth > 0 ? Math.max(1, Math.floor(containerWidth / perCategoryWidth)) : Math.min(10, totalCategories)
  const endPercent = totalCategories > 0 ? Math.min(100, Math.round((visibleCount / totalCategories) * 100)) : 100
  const rotate = totalCategories > visibleCount ? 30 : 0

  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow' 
      }
    },
    legend: {
      data: props.data.datasets.map(item => item.label)
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '12%', // 给 dataZoom slider 预留空间
      containLabel: true
    },
    dataZoom: totalCategories > visibleCount ? [
      {
        type: 'slider',
        show: true,
        xAxisIndex: 0,
        start: 0,
        end: endPercent,
        height: 18,
        bottom: 5,
        brushSelect: false,
        throttle: 50
      },
      {
        type: 'inside',
        xAxisIndex: 0,
        start: 0,
        end: endPercent,
        throttle: 50
      }
    ] : [],
    xAxis: {
      type: 'category',
      data: props.data.labels,
      axisLine: {
        lineStyle: {
          color: '#ddd'
        }
      },
      axisLabel: {
        interval: 0,
        rotate: rotate,
        hideOverlap: true
      }
    },
    yAxis: {
      type: 'value',
      splitLine: {
        lineStyle: {
          color: '#eee'
        }
      }
    },
    series: props.data.datasets.map(dataset => ({
      name: dataset.label,
      type: 'bar', 
      data: dataset.data,
      itemStyle: {
        color: dataset.borderColor
      },
      barWidth: `${barWidthPx}px`,
      barGap: '20%',
      barCategoryGap: '30%',
      emphasis: {
        focus: 'series'
      }
    }))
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

watch(() => props.data, () => {
  initChart()
}, { deep: true })
</script>
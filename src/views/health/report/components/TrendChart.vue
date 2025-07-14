<template>
  <div class="trend-chart">
    <h4 class="chart-title">历史趋势图</h4>
    <div class="chart-container" ref="chartRef"></div>
  </div>
</template>

<script setup>
import * as echarts from 'echarts'
import { onMounted, onUnmounted, ref, watch } from 'vue'

const props = defineProps({
  data: {
    type: Array,
    required: true
  },
  type: {
    type: String,
    required: true
  },
  unit: {
    type: String,
    default: ''
  }
})

const chartRef = ref(null)
let chartInstance = null

const getChartOptions = (isPrint = false) => {
  const dates = props.data.map(item => item.date)
  const series = []
  
  // 根据检测类型生成不同的图表
  switch (props.type) {
    case 'bp':
      series.push({
        name: '收缩压',
        type: 'line',
        data: props.data.map(item => item.systolic),
        smooth: true,
        lineStyle: { color: '#e74c3c' },
        itemStyle: { color: '#e74c3c' }
      })
      series.push({
        name: '舒张压',
        type: 'line',
        data: props.data.map(item => item.diastolic),
        smooth: true,
        lineStyle: { color: '#3498db' },
        itemStyle: { color: '#3498db' }
      })
      series.push({
        name: '心率',
        type: 'line',
        data: props.data.map(item => item.heartRate),
        smooth: true,
        lineStyle: { color: '#2ecc71' },
        itemStyle: { color: '#2ecc71' }
      })
      break
      
    case 'bo':
      series.push({
        name: '血氧饱和度',
        type: 'line',
        data: props.data.map(item => item.bloodOxygen),
        smooth: true,
        lineStyle: { color: '#9b59b6' },
        itemStyle: { color: '#9b59b6' }
      })
      series.push({
        name: '心率',
        type: 'line',
        data: props.data.map(item => item.heartRate),
        smooth: true,
        lineStyle: { color: '#e67e22' },
        itemStyle: { color: '#e67e22' }
      })
      break
      
    case 'temperature':
      series.push({
        name: '体温',
        type: 'line',
        data: props.data.map(item => item.temperature),
        smooth: true,
        lineStyle: { color: '#e74c3c' },
        itemStyle: { color: '#e74c3c' }
      })
      break
      
    case 'bf':
      series.push({
        name: '胆固醇',
        type: 'line',
        data: props.data.map(item => item.cholesterol),
        smooth: true,
        lineStyle: { color: '#e74c3c' },
        itemStyle: { color: '#e74c3c' }
      })
      series.push({
        name: 'HDL',
        type: 'line',
        data: props.data.map(item => item.hdl),
        smooth: true,
        lineStyle: { color: '#3498db' },
        itemStyle: { color: '#3498db' }
      })
      series.push({
        name: 'LDL',
        type: 'line',
        data: props.data.map(item => item.ldl),
        smooth: true,
        lineStyle: { color: '#2ecc71' },
        itemStyle: { color: '#2ecc71' }
      })
      series.push({
        name: '甘油三酯',
        type: 'line',
        data: props.data.map(item => item.trig),
        smooth: true,
        lineStyle: { color: '#f39c12' },
        itemStyle: { color: '#f39c12' }
      })
      break
      
    case 'bs':
      series.push({
        name: '血糖',
        type: 'line',
        data: props.data.map(item => item.bs),
        smooth: true,
        lineStyle: { color: '#e74c3c' },
        itemStyle: { color: '#e74c3c' }
      })
      break
      
    case 'rtcf':
      series.push({
        name: 'BMI',
        type: 'line',
        data: props.data.map(item => item.bmi),
        smooth: true,
        lineStyle: { color: '#e74c3c' },
        itemStyle: { color: '#e74c3c' }
      })
      series.push({
        name: '体脂率',
        type: 'line',
        data: props.data.map(item => item.bodyFat),
        smooth: true,
        lineStyle: { color: '#3498db' },
        itemStyle: { color: '#3498db' }
      })
      series.push({
        name: '肌肉量',
        type: 'line',
        data: props.data.map(item => item.muscle),
        smooth: true,
        lineStyle: { color: '#2ecc71' },
        itemStyle: { color: '#2ecc71' }
      })
      break
      
    default:
      series.push({
        name: '数值',
        type: 'line',
        data: props.data.map(item => item.value || 0),
        smooth: true,
        lineStyle: { color: '#3498db' },
        itemStyle: { color: '#3498db' }
      })
  }

  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      }
    },
    legend: {
      data: series.map(s => s.name),
      bottom: isPrint ? 5 : 0,
      textStyle: {
        fontSize: isPrint ? 10 : 12
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: isPrint ? '20%' : '15%',
      top: '10%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: dates,
      axisLabel: {
        rotate: isPrint ? 0 : 45,
        fontSize: isPrint ? 8 : 10,
        interval: isPrint ? 0 : 'auto'
      }
    },
    yAxis: {
      type: 'value',
      name: props.unit,
      nameLocation: 'middle',
      nameGap: isPrint ? 20 : 30,
      axisLabel: {
        fontSize: isPrint ? 8 : 10
      }
    },
    series: series
  }
}

const initChart = () => {
  if (chartRef.value) {
    chartInstance = echarts.init(chartRef.value)
    chartInstance.setOption(getChartOptions())
  }
}

const resizeChart = () => {
  if (chartInstance) {
    chartInstance.resize()
  }
}

onMounted(() => {
  initChart()
  window.addEventListener('resize', resizeChart)
})

onUnmounted(() => {
  if (chartInstance) {
    chartInstance.dispose()
  }
  window.removeEventListener('resize', resizeChart)
})

watch(() => props.data, () => {
  if (chartInstance) {
    chartInstance.setOption(getChartOptions())
  }
}, { deep: true })
</script>

<style scoped>
.trend-chart {
  margin-top: 20px;
}

.chart-title {
  font-size: 16px;
  font-weight: 600;
  color: #2c3e50;
  margin: 0 0 15px 0;
}

.chart-container {
  width: 100%;
  height: 350px;
  border: 1px solid #e1e8ed;
  border-radius: 4px;
}

</style> 
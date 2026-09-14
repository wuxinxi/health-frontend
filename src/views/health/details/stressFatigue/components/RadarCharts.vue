<template>
  <div class="rppg-card radar-card">
    <div class="card-header">FEATURE MAP</div>
    
    <div v-if="hasData" class="chart-container" ref="chartRef"></div>
    <el-empty v-else description="暂无可用视觉特征数据" :image-size="70" />
  </div>
</template>

<script setup>
import { computed, ref, onMounted, watch, onUnmounted } from 'vue'
import * as echarts from 'echarts'

const props = defineProps({
  radarData: {
    type: Array,
    default: () => []
  }
})

const chartRef = ref(null)
let chartInstance = null
const hasData = computed(() => props.radarData.some(value =>
  value !== null && value !== undefined && value !== '' && Number.isFinite(Number(value))))
const normalizedRadarData = computed(() => props.radarData.map(value => {
  if (value === null || value === undefined || value === '') return 0
  const number = Number(value)
  return Number.isFinite(number) ? Math.max(0, Math.min(100, number)) : 0
}))

const renderChart = () => {
  if (!chartRef.value) return
  if (!chartInstance) chartInstance = echarts.init(chartRef.value)
  
  const option = {
    radar: {
      indicator: [
        { name: '眼部疲劳表现', max: 100 },
        { name: '外观警觉表现', max: 100 },
        { name: '帧间姿态一致性', max: 100 },
        { name: '表情紧张表现', max: 100 }
      ],
      radius: '65%',
      splitNumber: 4,
      axisName: {
        color: '#606266',
        fontSize: 12
      },
      splitArea: {
        areaStyle: {
          color: ['#fff', '#fff', '#fff', '#fff'],
          shadowColor: 'rgba(0, 0, 0, 0.05)',
          shadowBlur: 10
        }
      },
      axisLine: {
        lineStyle: {
          color: '#E4E7ED'
        }
      },
      splitLine: {
        lineStyle: {
          color: '#E4E7ED'
        }
      }
    },
    series: [
      {
        type: 'radar',
        data: [
          {
            value: normalizedRadarData.value,
            name: '特征雷达图',
            itemStyle: {
              color: '#00A1C6'
            },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(0, 161, 198, 0.5)' },
                { offset: 1, color: 'rgba(0, 161, 198, 0.1)' }
              ])
            }
          }
        ]
      }
    ]
  }
  
  chartInstance.setOption(option)
}

watch(normalizedRadarData, renderChart, { deep: true, flush: 'post' })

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
.radar-card {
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

<template>
  <div class="rppg-card spectrum-card">
    <div class="card-header">12-D STATE SPECTRUM</div>
    <div class="card-title">十二维心理状态表现</div>
    <div class="sub-text">基于本次可见行为与模型分项的实验性映射；用于丰富状态展示，不代表人格、心理疾病或标准化量表结果。</div>
    
    <div v-if="spectrumData.length" class="spectrum-body">
      <!-- Radar -->
      <div class="radar-col">
        <div class="chart-container" ref="chartRef"></div>
      </div>
      
      <!-- Bars -->
      <div class="bars-col">
        <div class="bar-item" v-for="(item, idx) in spectrumData" :key="idx">
          <span class="b-label">{{ item.label }}</span>
          <div class="b-progress">
             <el-progress :percentage="item.value" :show-text="false" color="#0088A8" :stroke-width="6" />
          </div>
          <span class="b-val">{{ item.value.toFixed(1) }}</span>
        </div>
      </div>
    </div>
    <el-empty v-else description="暂无可用状态谱数据" :image-size="80" />
  </div>
</template>

<script setup>
import { computed, ref, onMounted, watch, onUnmounted } from 'vue'
import * as echarts from 'echarts'

const props = defineProps({
  spectrum: {
    type: Array,
    default: () => []
  }
})

const spectrumData = computed(() => props.spectrum
  .filter(item => item.value !== null && item.value !== undefined && item.value !== '')
  .map(item => ({
    label: item.label,
    value: Number(item.value)
  }))
  .filter(item => item.label && Number.isFinite(item.value))
  .map(item => ({ ...item, value: Math.max(0, Math.min(100, item.value)) })))

const chartRef = ref(null)
let chartInstance = null

const renderChart = () => {
  if (!chartRef.value) return
  if (!chartInstance) chartInstance = echarts.init(chartRef.value)
  
  const option = {
    radar: {
      indicator: spectrumData.value.map(item => ({ name: item.label, max: 100 })),
      radius: '60%',
      splitNumber: 4,
      axisName: {
        color: '#606266',
        fontSize: 10
      },
      splitArea: {
        areaStyle: {
          color: ['#fff', '#fff', '#fff', '#fff'],
          shadowColor: 'rgba(0, 0, 0, 0.05)',
          shadowBlur: 10
        }
      },
      axisLine: { lineStyle: { color: '#E4E7ED' } },
      splitLine: { lineStyle: { color: '#E4E7ED' } }
    },
    series: [
      {
        type: 'radar',
        data: [
          {
            value: spectrumData.value.map(item => item.value),
            name: '十二维状态',
            itemStyle: { color: '#00A1C6' },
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

watch(spectrumData, () => {
  renderChart()
}, { deep: true, flush: 'post' })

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
.sub-text {
  font-size: 12px;
  color: var(--rppg-text-secondary);
  margin-top: -10px;
  margin-bottom: 20px;
}

.spectrum-body {
  display: flex;
  gap: 40px;
}

.radar-col {
  flex: 1;
  min-width: 300px;
  .chart-container {
    width: 100%;
    height: 350px;
  }
}

.bars-col {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  
  .bar-item {
    display: flex;
    align-items: center;
    margin-bottom: 12px;
    
    .b-label {
      width: 120px;
      font-size: 13px;
      font-weight: 500;
      color: var(--rppg-text-main);
    }
    
    .b-progress {
      flex: 1;
      padding: 0 16px;
    }
    
    .b-val {
      width: 40px;
      text-align: right;
      font-size: 13px;
      font-weight: bold;
      color: var(--rppg-text-main);
    }
  }
}
</style>

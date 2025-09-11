<template>
    <div class="stats-trend-panel">
        <div class="trend-area">
            <div class="trend-toolbar">
                <el-radio-group v-model="innerRange" size="small" @change="handleRangeChange">
                    <el-radio-button label="7">{{ $t('index.sevenDays') }}</el-radio-button>
                    <el-radio-button label="30">{{ $t('index.thirtyDays') }}</el-radio-button>
                    <el-radio-button label="90">{{ $t('index.ninetyDays') }}</el-radio-button>
                </el-radio-group>
            </div>
            <div class="trend-holder">
              <div ref="trendRef" class="trend-chart" v-show="hasData"></div>
              <EmptyBubbles v-if="!hasData" />
            </div>
        </div>
        <div class="abnormal-area">
          <div class="abnormal-header">
            <div class="abnormal-title">{{ $t('index.abnormalStatistics') }}</div>
            <el-radio-group v-model="abnormalDays" size="small" @change="handleAbnormalDaysChange">
                    <el-radio-button label="7">{{ $t('index.sevenDays') }}</el-radio-button>
                    <el-radio-button label="30">{{ $t('index.thirtyDays') }}</el-radio-button>
                    <el-radio-button label="90">{{ $t('index.ninetyDays') }}</el-radio-button>
                </el-radio-group>
          </div>
            
            <div class="abnormal-list one-line">
                <div v-for="item in abnormalities" :key="item.key" class="abnormal-item one-line-item">
                    <span class="abnormal-label">{{ item.label }}</span>
                    <div class="abnormal-progress">
                        <el-progress :percentage="calcPercent(item)" :stroke-width="8" :show-text="false"
                            :color="item.color || defaultColor" />
                    </div>
                    <span class="abnormal-count">{{ item.count }}/{{ item.total }}</span>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import * as echarts from 'echarts'
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import EmptyBubbles from './EmptyBubbles.vue'

const props = defineProps({
  trend: {
    type: Object,
    // 新结构：{ labels: string[], data: number[], name?: string, color?: string }
    default: () => ({ labels: [], data: [] })
  },
  abnormalities: {
    type: Array,
    default: () => []
  },
  height: {
    type: [Number, String],
    default: 300
  },
  selectedRange: {
    type: String,
    default: '7'
  }
})

const emit = defineEmits(['range-change'])

const defaultColor = '#FF9F40'
const trendRef = ref(null)
let chartInstance = null
let resizeObserver = null
let rafId = null

const chartHeight = computed(() => typeof props.height === 'number' ? `${props.height}px` : props.height)

const innerRange = ref(props.selectedRange)
watch(() => props.selectedRange, (v) => innerRange.value = v)

const abnormalDays = ref("7")

let hasAnimated = false

const hasData = computed(() => {
  const arr = props.trend && Array.isArray(props.trend.data) ? props.trend.data : []
  return arr.length > 0 && arr.some(v => Number(v) > 0)
})

const buildSeries = () => {
  const realData = Array.isArray(props.trend.data) ? props.trend.data : []
  const initialData = !hasAnimated ? realData.map(() => 0) : realData
  return [{
    name: props.trend.name || '新增用户',
    type: 'line',
    data: initialData,
    smooth: false,
    areaStyle: {
      color: {
        type: 'linear',
        x: 0,
        y: 0,
        x2: 0,
        y2: 1,
        colorStops: [
          { offset: 0, color: 'rgba(255, 159, 64, 0.8)' }, // 顶部颜色（较深）
          { offset: 1, color: 'rgba(255, 159, 64, 0.1)' }  // 底部颜色（较浅/透明）
        ]
      }
    },
    showSymbol: true,
    lineStyle: { width: 2 },
    itemStyle: props.trend.color ? { color: props.trend.color } : undefined,
    emphasis: { focus: 'series' },
    animation: true,
    animationDuration: hasAnimated ? 300 : 1000,
    animationEasing: hasAnimated ? 'linear' : 'cubicOut',
    animationDelay: (idx) => (hasAnimated ? 0 : idx * 20)
  }]
}

const initChart = () => {
  if (chartInstance) {
    chartInstance.dispose()
  }
  if (!hasData.value) return
  chartInstance = echarts.init(trendRef.value)
  const labels = (props.trend && Array.isArray(props.trend.labels)) ? props.trend.labels : []
  const option = {
    animation: true,
    animationDuration: hasAnimated ? 300 : 800,
    animationEasing: hasAnimated ? 'linear' : 'quadraticOut',
    animationThreshold: 5000,
    toolbox: {
    show: true, // 显示工具栏
    right: 30, 
    feature: {
      // 1. 保存图片
      saveAsImage: { 
        show: true,
        title: '保存图片', // 鼠标悬停提示文字
        type: 'png', // 保存格式（png/jpeg/svg）
        backgroundColor: '#fff' // 图片背景色
      },
      
      magicType: { 
        show: true,
        title: {
          line: '切换为折线图',
          bar: '切换为柱状图',
        },
        type: ['line', 'bar'] 
      },
      restore: { show: true, title: '还原' }, 
    }
  },
    grid: { left: '3%', right: '4%', bottom: '12%', top: '15%', containLabel: true },
    tooltip: { trigger: 'axis' },
    legend: { type: 'scroll', data: [props.trend.name] },
    xAxis: { type: 'category', data: labels, boundaryGap: false, axisLine: { lineStyle: { color: '#ddd' } }, axisLabel: { color: '#606266' } },
    yAxis: { type: 'value', axisLabel: { color: '#606266' }, splitLine: { lineStyle: { color: '#eee' } } },
    series: buildSeries(),
    graphic: {
    elements: [{
      type: 'text',
      left: '2%', 
      top: '2%',
      // 文本样式
      style: {
        text: new Date().getFullYear(), // 你的标签文字
        fontSize: 14,
        fill: '#333', // 文字颜色（必填，默认可能透明）
        fontWeight: 'bold'
      },
    
    }]
  }
  }
  chartInstance.setOption(option, true)
  if (!hasAnimated) {
    const realDataNext = Array.isArray(props.trend.data) ? props.trend.data : []
    setTimeout(() => {
      if (!chartInstance) return
      chartInstance.setOption({
        series: [{ data: realDataNext }]
      })
      hasAnimated = true
    }, 60)
  }
}

function hasNonZeroSize() {
  const el = trendRef.value
  if (!el) return false
  const { clientWidth, clientHeight } = el
  return clientWidth > 0 && clientHeight > 0
}

function initWhenReady() {
  if (hasNonZeroSize()) {
    initChart()
    return
  }
  rafId = requestAnimationFrame(initWhenReady)
}

const calcPercent = (item) => {
  const total = Number(item.total) || 0
  const count = Number(item.count) || 0
  if (total <= 0) return 0
  const pct = Math.round((count / total) * 100)
  return Math.max(0, Math.min(100, pct))
}

onMounted(async () => {
  await nextTick()
  initWhenReady()
  if ('ResizeObserver' in window) {
    resizeObserver = new ResizeObserver(() => chartInstance && chartInstance.resize())
    trendRef.value && resizeObserver.observe(trendRef.value)
  } else {
    window.addEventListener('resize', () => chartInstance && chartInstance.resize())
  }
})

onUnmounted(() => {
  if (chartInstance) chartInstance.dispose()
  if (resizeObserver) resizeObserver.disconnect()
  if (rafId) cancelAnimationFrame(rafId)
})

watch(() => props.trend, () => initChart(), { deep: true })

function handleRangeChange(val) {
  emit('range-change', val)
}

function handleAbnormalDaysChange(days) {
  emit('abnormal-days-change', days)
}

</script>

<style scoped>
.stats-trend-panel {
    display: flex;
    gap: 16px;
    width: 100%;
}

.trend-area {
    flex: 2;
}

.trend-toolbar {
    display: flex;
    justify-content: flex-start;
    margin-bottom: 8px;
}

.trend-chart {
    width: 100%;
    height: v-bind(chartHeight);
}

.trend-holder {
    position: relative;
    width: 100%;
    height: v-bind(chartHeight);
}

.abnormal-area {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.abnormal-header {
  display: flex;
  justify-content: space-between;
}

.abnormal-title {
    font-weight: 600;
    color: #303133;
}

.abnormal-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.abnormal-list.one-line {
    gap: 8px;
}

.abnormal-item {
    background: #fff;
    border: 1px solid #ebeef5;
    border-radius: 8px;
    padding: 10px 12px;
}

.one-line-item {
    display: grid;
    grid-template-columns: auto 1fr auto;
    align-items: center;
    column-gap: 10px;
}

.abnormal-progress {
    width: 100%;
}

.abnormal-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
}

.abnormal-label {
    color: #606266;
}

.abnormal-count {
    color: #303133;
    font-weight: 600;
}

@media (max-width: 767px) {
    .stats-trend-panel {
        flex-direction: column;
    }
}
</style>

<template>
    <div class="trend-chart">
        <h4 class="chart-title">历史趋势图</h4>
        <div class="chart-container" ref="chartRef"></div>
    </div>
</template>

<script setup>
import * as echarts from 'echarts'

const props = defineProps({
    defaultType: {
        type: String,
        default: 'line',
        validator: (value) => ['line', 'bar'].includes(value)
    },
    data: {
        type: Object,
        required: true
    }
})

const chartRef = ref(null)
let chartInstance = null

const grid = {
    left: '3%',
    right: '4%',
    bottom: '3%',
    containLabel: true
}

const xAxis = {
    type: 'category',
    boundaryGap: false,
    data: props.data.labels,
    axisLabel: {
        rotate: 45,
        fontSize: 10
    },
    axisLine: {
        lineStyle: {
            color: '#ddd'
        }
    }
}

const yAxis = {
    type: 'value',
    splitLine: {
        lineStyle: {
            color: '#eee'
        }
    }
}

const initLineChart = () => {
    const option = {
        tooltip: {
            trigger: 'axis',
            axisPointer: {
                type: 'line'
            }
        },
        legend: {
            data: props.data.datasets.map(item => item.label)
        },
        grid: grid,
        xAxis: xAxis,
        yAxis: yAxis,
        series: props.data.datasets.map(dataset => ({
            name: dataset.label,
            type: 'line',
            data: dataset.data,
            itemStyle: {
                color: dataset.borderColor
            },
            lineStyle: {
                color: dataset.borderColor,
                width: 2
            },
            symbol: 'circle',
            symbolSize: 6,
            smooth: true,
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

const initBarChart = () => {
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
        grid: grid,
        xAxis: xAxis,
        yAxis: yAxis,
        series: props.data.datasets.map(dataset => ({
            name: dataset.label,
            type: 'bar',
            data: dataset.data,
            itemStyle: {
                color: dataset.borderColor
            },
            barWidth: '15px',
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

const initChart = () => {
    if (props.defaultType === 'line') {
        initLineChart()
    } else {
        initBarChart()
    }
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
    height: 300px;
}

</style>
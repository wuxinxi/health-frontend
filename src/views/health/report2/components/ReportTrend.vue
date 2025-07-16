<template>
    <div class="trend-chart">
        <h4 class="chart-title">历史趋势图</h4>
        <div class="chart-container" ref="chartRef" v-show="!isPrinting"></div>
        <div v-show="isPrinting">
            <img :src="chartImageUrl" style="width:100%; height:300px;" />
        </div>
    </div>
</template>

<script setup>
import { PRINT_ENDING, PRINT_PREPARE } from "@/constants/bus_constants";
import emitter from "@/utils/bus";
import * as echarts from 'echarts';
const isPrinting = ref(false);
const chartImageUrl = ref('')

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
        animation: false,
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
        xAxis: {
            type: 'category',
            boundaryGap: false,
            data: props.data.labels,
            axisLabel: {
                rotate: 45,
                fontSize: 10,
                color: '#C0C0C0'
            },
            axisLine: {
                lineStyle: {
                    color: '#ddd'
                }
            }
        }
        ,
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
    chartInstance.setOption(option, {
        animation: false
    })
}

const initBarChart = () => {
    const option = {
        animation: false,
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
        xAxis: {
            type: 'category',
            boundaryGap: false,
            data: props.data.labels,
            axisLabel: {
                rotate: 45,
                fontSize: 10,
                color: '#C0C0C0'
            },
            axisLine: {
                lineStyle: {
                    color: '#ddd'
                }
            }
        },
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

    chartImageUrl.value = chartInstance.getDataURL({ pixelRatio: 2 })
}

onMounted(() => {
    initChart()
    window.addEventListener('resize', handleResize)

    emitter.on(PRINT_PREPARE, handleBeforePrint)
    emitter.on(PRINT_ENDING, handleAfterPrint)
})

onUnmounted(() => {
    emitter.off(PRINT_PREPARE, handleBeforePrint)
    emitter.off(PRINT_ENDING, handleAfterPrint)
    if (chartInstance) {
        chartInstance.dispose()
    }
    window.removeEventListener('resize', handleResize)
})


function handleBeforePrint() {
    isPrinting.value = true
}

function handleAfterPrint() {
    isPrinting.value = false
}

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
<template>
    <BaseLayout>
        <el-card class="scl90-summary" header="SCL-90症状自评量表完整报告">
            <el-descriptions :column="3" border>
                <el-descriptions-item label="总分">{{ summary.total }}</el-descriptions-item>
                <el-descriptions-item label="总均分">{{ summary.avg }}</el-descriptions-item>
                <el-descriptions-item label="阳性项目数">{{ summary.positiveCount }}</el-descriptions-item>
                <el-descriptions-item label="阳性项目均分">{{ summary.positiveAvg }}</el-descriptions-item>
                <el-descriptions-item label="阴性项目数">{{ summary.negativeCount }}</el-descriptions-item>
                <el-descriptions-item label="结果">{{ summary.result }}</el-descriptions-item>
            </el-descriptions>
        </el-card>

        <el-card class="scl90-table" header="因子得分">
            <el-table :data="factorTable" style="width: 100%">
                <el-table-column prop="index" label="编号" width="60" />
                <el-table-column prop="factor" label="因子" />
                <el-table-column prop="originalScore" label="原始分" />
                <el-table-column prop="referenceValue" label="参考值" />
                <el-table-column prop="factorScore" label="因子分" />
            </el-table>
        </el-card>

        <el-card class="scl90-chart" header="结果剖析图">
            <div ref="chartRef" style="width: 100%; height: 350px;"></div>
        </el-card>
    </BaseLayout>
</template>

<script setup name="MedicalScal90Detail">
import BaseLayout from '@/components/HealthDetail/BaseLayout.vue'
import * as echarts from 'echarts'

// mock 数据
const summary = ref({
    total: 90,
    avg: 1,
    positiveCount: 90,
    positiveAvg: 1,
    negativeCount: 0,
    result: '无症状',
})

const factorTable = ref([
    { index: 1, factor: '躯体化', originalScore: 12, referenceValue: 1.85, factorScore: 1 },
    { index: 2, factor: '强迫症状', originalScore: 8, referenceValue: 2.2, factorScore: 1 },
    { index: 3, factor: '人际关系敏感', originalScore: 9, referenceValue: 2.16, factorScore: 1 },
    { index: 4, factor: '抑郁', originalScore: 13, referenceValue: 2.09, factorScore: 1 },
    { index: 5, factor: '焦虑', originalScore: 10, referenceValue: 1.82, factorScore: 1 },
    { index: 6, factor: '敌对', originalScore: 6, referenceValue: 2.04, factorScore: 1 },
    { index: 7, factor: '恐怖', originalScore: 7, referenceValue: 1.64, factorScore: 1 },
    { index: 8, factor: '偏执', originalScore: 6, referenceValue: 2, factorScore: 1 },
    { index: 9, factor: '精神病性', originalScore: 10, referenceValue: 1.71, factorScore: 1 },
    { index: 10, factor: '其他', originalScore: 7, referenceValue: 2.27, factorScore: 1 },
])

const chartRef = ref(null)

const chartLabels = factorTable.value.map(item => item.factor)
const referenceData = factorTable.value.map(item => item.referenceValue)
const userData = factorTable.value.map(item => item.factorScore)

function renderChart() {
    if (!chartRef.value) return
    const chart = echarts.init(chartRef.value)
    const option = {
        tooltip: { trigger: 'axis' },
        legend: {
            data: ['参考值', '您的分数'],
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
                name: '参考值',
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
                name: '您的分数',
                type: 'line',
                data: userData,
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
    chart.setOption(option)
}

onMounted(() => {
    nextTick(() => {
        renderChart()
    })
})
</script>

<style scoped>
.scl90-summary,
.scl90-table,
.scl90-chart {
    margin-bottom: 24px;
}
</style>

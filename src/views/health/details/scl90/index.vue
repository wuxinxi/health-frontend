<template>
    <BaseLayout :check-time="checkTime" :user-info="userInfo">
        <el-card class="scl90-summary" header="SCL-90症状自评量表完整报告">
            <el-descriptions :column="3" border>
                <el-descriptions-item label="总分">{{ data.totalScore }}</el-descriptions-item>
                <el-descriptions-item label="总均分">{{ data.totalAvg }}</el-descriptions-item>
                <el-descriptions-item label="阳性项目数">{{ data.positiveCount }}</el-descriptions-item>
                <el-descriptions-item label="阳性项目均分">{{ data.positiveAvg }}</el-descriptions-item>
                <el-descriptions-item label="阴性项目数">{{ data.negativeCount }}</el-descriptions-item>
                <el-descriptions-item label="结果">{{ data.result }}</el-descriptions-item>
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

        <AiSuggestionCard
          :evaluation="aiEvaluation"
          :suggestions="suggestions" />
    </BaseLayout>
</template>

<script setup name="MedicalScal90Detail">
import BaseLayout from '@/components/HealthDetail/BaseLayout.vue'
import AiSuggestionCard from '@/components/HealthDetail/AiSuggestionCard.vue'
import { getArchiveById } from "@/api/health/archive";
import { getInfoByCheckupId, getListByLatest } from "@/api/health/scl90";
import i18n from '@/language';

import { useRoute } from 'vue-router'
const route = useRoute()

import * as echarts from 'echarts'
let chartInstance = null

const userInfo = ref({
  avatar: null,
  name: '',
  gender: -1,
  birthday: null,
  selfPhone: '',
  address: ''
})

const checkTime = ref('')
const aiEvaluation = ref('')
const factorTable = ref([])
const data = ref({})
const userData = ref([])

const suggestions = ref([])

onMounted(() => {
  initChart()
  window.addEventListener('resize', handleResize)
  const stateMeta = route.query
  const checkupId = route.params.id
  const archiveId = atob(stateMeta.ARCHIVE)
  getArchiveInfo(archiveId)
  getScl90Info(checkupId)
//   const query = {archiveId: archiveId}
//   getScl90ListByLatest(query)
})

function getArchiveInfo(archiveId) {
  getArchiveById(archiveId).then((response) => {
    userInfo.value = response.data
  })
}

function getScl90Info(checkupId) {
    getInfoByCheckupId(checkupId).then((response) => {
      const scl90Info = response.data
      data.value = scl90Info
      checkTime.value = scl90Info.measuredAt
      aiEvaluation.value = scl90Info.aiSuggestion
      factorTable.value = [
        { index: 1, factor: '躯体化', originalScore: scl90Info.somatizationOriginalScore, referenceValue: 1.85, factorScore: scl90Info.somatizationFactorScore },
        { index: 2, factor: '强迫症状', originalScore: scl90Info.obsessiveCompulsiveOriginalScore, referenceValue: 2.2, factorScore: scl90Info.obsessiveCompulsiveFactorScore },
        { index: 3, factor: '人际关系敏感', originalScore: scl90Info.interpersonalSensitivityOriginalScore, referenceValue: 2.16, factorScore: scl90Info.interpersonalSensitivityFactorScore },
        { index: 4, factor: '抑郁', originalScore: scl90Info.depressionOriginalScore, referenceValue: 2.09, factorScore: scl90Info.depressionFactorScore },
        { index: 5, factor: '焦虑', originalScore: scl90Info.anxietyOriginalScore, referenceValue: 1.82, factorScore: scl90Info.anxietyFactorScore  },
        { index: 6, factor: '敌对', originalScore: scl90Info.hostilityOriginalScore, referenceValue: 2.04, factorScore: scl90Info.hostilityFactorScore  },
        { index: 7, factor: '恐怖', originalScore: scl90Info.phobicAnxietyOriginalScore, referenceValue: 1.64, factorScore: scl90Info.phobicAnxietyFactorScore },
        { index: 8, factor: '偏执', originalScore: scl90Info.paranoidIdeationOriginalScore, referenceValue: 2, factorScore: scl90Info.paranoidIdeationFactorScore },
        { index: 9, factor: '精神病性', originalScore: scl90Info.psychoticismOriginalScore, referenceValue: 1.71, factorScore: scl90Info.psychoticismFactorScore },
        { index: 10, factor: '其他', originalScore: scl90Info.otherOriginalScore, referenceValue: 2.27, factorScore: scl90Info.otherFactorScore },
      ]
      userData.value = factorTable.value.map(item => item.factorScore)
  })
}

function getScl90ListByLatest(query) {
  getListByLatest(query).then((response) => {
    const scl90List = response.rows
    
  })
}

const chartRef = ref(null)
const referenceData = [1.85, 2.2, 2.16, 2.09, 1.82, 2.04, 1.64, 2, 1.71, 2.27]
const chartLabels = ['躯体化', '强迫症状', '人际关系敏感', '抑郁', '焦虑', '敌对', '恐怖', '偏执', '精神病性', '其他']

function initChart() {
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
                data: userData.value,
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
    if (chartInstance) {
      chartInstance.dispose()
    }
    chartInstance = echarts.init(chartRef.value)
    chartInstance.setOption(option)
}

onUnmounted(() => {
  if (chartInstance) {
    chartInstance.dispose()
  }
  window.removeEventListener('resize', handleResize)
})

const handleResize = () => {
  chartInstance && chartInstance.resize()
}

watch(() => userData.value, () => {
  initChart()
}, { deep: true })
</script>

<style scoped>
.scl90-summary,
.scl90-table,
.scl90-chart {
    margin-bottom: 24px;
}
</style>

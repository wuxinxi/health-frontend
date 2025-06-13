<template>
    <BaseLayout :check-time="checkTime" :user-info="userInfo">
        <el-card class="scl90-summary" :header="$t('views.scl90.title')">
            <el-descriptions :column="3" border>
                <el-descriptions-item :label="$t('views.scl90.totalScore')">{{ data.totalScore }}</el-descriptions-item>
                <el-descriptions-item :label="$t('views.scl90.totalAvg')">{{ data.totalAvg }}</el-descriptions-item>
                <el-descriptions-item :label="$t('views.scl90.positiveCount')">{{ data.positiveCount }}</el-descriptions-item>
                <el-descriptions-item :label="$t('views.scl90.positiveAvg')">{{ data.positiveAvg }}</el-descriptions-item>
                <el-descriptions-item :label="$t('views.scl90.negativeCount')">{{ data.negativeCount }}</el-descriptions-item>
                <el-descriptions-item :label="$t('views.scl90.result')">{{ data.result }}</el-descriptions-item>
            </el-descriptions>
        </el-card>

        <el-card class="scl90-table" :header="$t('views.scl90.factorScore')">
            <el-table :data="factorTable" style="width: 100%">
                <el-table-column prop="index" :label="$t('views.scl90.number')" width="60" />
                <el-table-column prop="factor" :label="$t('views.scl90.factor')" />
                <el-table-column prop="originalScore" :label="$t('views.scl90.originalScore')" />
                <el-table-column prop="referenceValue" :label="$t('views.scl90.referenceValue')" />
                <el-table-column prop="factorScore" :label="$t('views.scl90.factorScore3')" />
            </el-table>
        </el-card>

        <el-card class="scl90-chart" :header="$t('views.scl90.resultAnalysisDiagram')">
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
        { index: 1, factor: chartLabels[0], originalScore: scl90Info.somatizationOriginalScore, referenceValue: referenceData[0], factorScore: scl90Info.somatizationFactorScore },
        { index: 2, factor: chartLabels[1], originalScore: scl90Info.obsessiveCompulsiveOriginalScore, referenceValue: referenceData[1], factorScore: scl90Info.obsessiveCompulsiveFactorScore },
        { index: 3, factor: chartLabels[2], originalScore: scl90Info.interpersonalSensitivityOriginalScore, referenceValue: referenceData[2], factorScore: scl90Info.interpersonalSensitivityFactorScore },
        { index: 4, factor: chartLabels[3], originalScore: scl90Info.depressionOriginalScore, referenceValue: referenceData[3], factorScore: scl90Info.depressionFactorScore },
        { index: 5, factor: chartLabels[4], originalScore: scl90Info.anxietyOriginalScore, referenceValue: referenceData[4], factorScore: scl90Info.anxietyFactorScore  },
        { index: 6, factor: chartLabels[5], originalScore: scl90Info.hostilityOriginalScore, referenceValue: referenceData[5], factorScore: scl90Info.hostilityFactorScore  },
        { index: 7, factor: chartLabels[6], originalScore: scl90Info.phobicAnxietyOriginalScore, referenceValue: referenceData[6], factorScore: scl90Info.phobicAnxietyFactorScore },
        { index: 8, factor: chartLabels[7], originalScore: scl90Info.paranoidIdeationOriginalScore, referenceValue: referenceData[7], factorScore: scl90Info.paranoidIdeationFactorScore },
        { index: 9, factor: chartLabels[8], originalScore: scl90Info.psychoticismOriginalScore, referenceValue: referenceData[8], factorScore: scl90Info.psychoticismFactorScore },
        { index: 10, factor:chartLabels[9], originalScore: scl90Info.otherOriginalScore, referenceValue: referenceData[9], factorScore: scl90Info.otherFactorScore },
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
const chartLabels = [i18n.global.t('views.scl90.somatization'), i18n.global.t('views.scl90.obsessiveCompulsive'), i18n.global.t('views.scl90.interpersonalSensitivity'), i18n.global.t('views.scl90.depression'), i18n.global.t('views.scl90.anxiety'), i18n.global.t('views.scl90.hostility'), i18n.global.t('views.scl90.phobicAnxiety'), i18n.global.t('views.scl90.paranoidIdeation'), i18n.global.t('views.scl90.psychoticism'), i18n.global.t('common.other'),]

function initChart() {
    const option = {
        tooltip: { trigger: 'axis' },
        legend: {
            data: [i18n.global.t('views.scl90.referenceValue'), i18n.global.t('views.scl90.yourScore')],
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
                name: i18n.global.t('views.scl90.referenceValue'),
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
                name: i18n.global.t('views.scl90.yourScore'),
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

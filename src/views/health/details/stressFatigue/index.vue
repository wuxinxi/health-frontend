<template>
  <BaseLayout :check-time="reportTime" :user-info="userInfo">
    <div class="rppg-report-container" v-loading="loading">
      <div v-if="reportData" class="report-content">
        <!-- Row 1: Vital Signals, State Index, Radar Chart, HR Line -->
        <div class="row-1">
          <div class="col-vital">
            <VitalSignal :heartRate="reportData.heartRate" />
          </div>
          <div class="col-state">
            <StateIndex :pressure="reportData.pressure" :fatigue="reportData.fatigue" :features="reportData.features" />
          </div>
          <div class="col-radar">
            <RadarCharts :radarData="reportData.radarData" />
          </div>
          <div class="col-hr-line">
            <HeartRateLine :hrSeries="reportData.hrSeries" />
          </div>
        </div>

        <!-- Row 2: Observation Basis & Telemetry -->
        <div class="row-2">
          <ObservationTelemetry
            :telemetry="reportData.telemetry"
            :capture="reportData.capture"
            :basis="reportData.basis"
            :advice="reportData.advice"
          />
        </div>

        <!-- Row 3: Structured physiology and facial behavior metrics -->
        <div class="row-3">
          <PhysiologyGrid :physiology="reportData.physiology" :behavior="reportData.behavior" />
        </div>

        <!-- Row 4: Consensus -->
        <div class="row-4">
          <ConsensusTable :consensusList="reportData.consensusList" />
        </div>

        <!-- Row 5: 12-D State Spectrum -->
        <div class="row-5">
          <StateSpectrum :spectrum="reportData.spectrum" />
        </div>

        <!-- 能力/负荷画像、综合评估、行动建议；原始问卷不在报告中展示。 -->
        <div class="row-7">
          <AppReportSections :report="reportData.appReport">
            <template #assessment>
              <AssessmentSummary :assessment="reportData.assessment" />
            </template>
          </AppReportSections>
        </div>
      </div>
      <el-empty v-else-if="!loading" :description="loadError || '暂无检测记录'" />
    </div>
  </BaseLayout>
</template>

<script setup name="MedicalStressFatigueDetail">
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import { getStressFatigueReport } from '@/api/health/stressFatigue'
import { getArchiveById } from '@/api/health/archive'
import BaseLayout from '@/components/HealthDetail/BaseLayout.vue'
import { useHealthContext } from '@/composables/useHealthContext'
import { CHECK_TYPE } from '@/constants/check_type_constants'
import { mapStressFatigueReport } from './reportMapper'

// Component Imports
import VitalSignal from './components/VitalSignal.vue'
import StateIndex from './components/StateIndex.vue'
import RadarCharts from './components/RadarCharts.vue'
import HeartRateLine from './components/HeartRateLine.vue'
import ObservationTelemetry from './components/ObservationTelemetry.vue'
import PhysiologyGrid from './components/PhysiologyGrid.vue'
import ConsensusTable from './components/ConsensusTable.vue'
import StateSpectrum from './components/StateSpectrum.vue'
import AssessmentSummary from './components/AssessmentSummary.vue'
import AppReportSections from './components/AppReportSections.vue'

const route = useRoute()

const loading = ref(true)
const reportData = ref(null)
const loadError = ref('')
const reportTime = ref(new Date().toLocaleString())

// 用户信息
const userInfo = ref({
  avatar: '',
  name: '',
  gender: -1,
  birthday: null,
  selfPhone: '',
  address: ''
})

// 注册 AI 上下文
useHealthContext(computed(() => {
  if (!userInfo.value.id || !reportData.value) return null
  return {
    type: CHECK_TYPE.STRESS_FATIGUE,
    typeName: 'AI心理测评',
    residentId: userInfo.value.id,
    residentName: userInfo.value.name,
    checkTime: reportTime.value,
    data: [
      { name: '心率', value: reportData.value.heartRate, unit: 'BPM' },
      { name: '压力指数', value: reportData.value.pressure.value, unit: '' },
      { name: '疲劳指数', value: reportData.value.fatigue.value, unit: '' }
    ]
  }
}))

const getArchiveInfo = (archiveId) => {
  if (!archiveId) return
  getArchiveById(archiveId).then((response) => {
    userInfo.value = response.data || userInfo.value
  }).catch(e => console.error(e))
}

// 初始化数据
const initData = async () => {
  loading.value = true
  loadError.value = ''
  reportData.value = null
  try {
    const id = route.params.id || route.query.id
    if (!id) {
      loadError.value = '缺少检测记录编号'
      return
    }
    const res = await getStressFatigueReport(id)
    if (res.code === 200 && res.record) {
      parseBackendData(res.record, res.analysisResult, res.data)
    } else {
      loadError.value = res.msg || '未找到检测记录'
    }
  } catch (error) {
    console.error("Failed to fetch report data:", error)
    loadError.value = '检测报告加载失败，请稍后重试'
  } finally {
    loading.value = false
  }
}

// 解析正式记录中的 reportJson；结构以 stress-fatigue-result-schema.md 为准。
const parseBackendData = (data, analysisResult, session) => {
  const mapped = mapStressFatigueReport(data, analysisResult, session, reportTime.value)
  reportTime.value = mapped.reportTime
  getArchiveInfo(mapped.archiveId)
  reportData.value = mapped.reportData
}

onMounted(initData)
</script>

<style lang="scss" scoped>
/* 局部主题变量，完美还原截图 UI 风格 */
.rppg-report-container {
  --rppg-primary: #0088A8;
  --rppg-primary-light: rgba(0, 136, 168, 0.1);
  --rppg-bg: #F5F7FA;
  --rppg-card-bg: #FFFFFF;
  --rppg-border: #DCEEF2;
  --rppg-text-main: #303133;
  --rppg-text-secondary: #909399;
  --rppg-radius: 8px;

  background-color: var(--rppg-bg);
  min-height: 100vh;
  padding: 20px;
  overflow-x: hidden;

  /* 根据 Pad 横向比例设定的最小宽度 */
  min-width: 1280px;
}

.report-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-top: 20px;
}

/* 核心布局 Row 1 */
.row-1 {
  display: grid;
  grid-template-columns: 280px 1fr 1fr 1fr;
  gap: 20px;
}

/* 基础卡片样式，可以作用于子组件的顶级容器 */
:deep(.rppg-card) {
  background: var(--rppg-card-bg);
  border: 1px solid var(--rppg-border);
  border-radius: var(--rppg-radius);
  padding: 20px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.02);

  .card-header {
    color: var(--rppg-primary);
    font-size: 12px;
    font-weight: bold;
    text-transform: uppercase;
    margin-bottom: 4px;
    letter-spacing: 0.5px;
  }

  .card-title {
    color: var(--rppg-text-main);
    font-size: 16px;
    font-weight: bold;
    margin-bottom: 16px;
  }
}

.row-2,
.row-3,
.row-4,
.row-5,
.row-6,
.row-7 {
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;
}
</style>

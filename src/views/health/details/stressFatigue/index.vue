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

const parseJson = (value) => {
  if (!value) return {}
  if (typeof value === 'object') return value
  try {
    return JSON.parse(value)
  } catch (error) {
    console.error('Failed to parse stress-fatigue report JSON', error)
    return {}
  }
}

const finite = (...values) => {
  for (const value of values) {
    if (value === null || value === undefined || value === '') continue
    const number = Number(value)
    if (Number.isFinite(number)) return number
  }
  return null
}

const percent = (value) => {
  const number = finite(value)
  if (number === null) return null
  return Math.max(0, Math.min(100, number >= 0 && number <= 1 ? number * 100 : number))
}

const formatValue = (value, unit = '', digits = 1) => {
  const number = finite(value)
  return number === null ? '—' : `${number.toFixed(digits)}${unit}`
}

const formatConfidence = (value) => {
  const number = percent(value)
  return number === null ? '—' : `${number.toFixed(0)}%`
}

const asArray = (value) => Array.isArray(value) ? value : []

const textList = (value) => asArray(value)
  .map(item => typeof item === 'string' ? item : item?.text || item?.description || item?.observation)
  .filter(Boolean)

// 解析正式记录中的 reportJson；结构以 stress-fatigue-result-schema.md 为准。
const parseBackendData = (data, analysisResult, session) => {
  const report = analysisResult || parseJson(data.reportJson)
  const physiology = report.physiology || parseJson(data.physiologyJson)
  const behavior = report.facialBehavior || parseJson(data.behaviorJson)
  const questionnaire = report.questionnaire || parseJson(data.questionnaireJson)
  const assessment = report.assessment || {}
  const visual = assessment.visual || parseJson(data.visualAssessmentJson)
  const comprehensive = assessment.comprehensive || {}
  const heartRate = physiology.heartRate || {}
  const metrics = physiology.rppgMetrics || {}
  const hrv = metrics.hrv || {}
  const pulseInterval = metrics.pulseIntervalVariation || {}
  const respiration = metrics.respiration || {}
  const pulseAmplitude = metrics.pulseAmplitude || {}
  const eye = behavior.eye || {}
  const mouth = behavior.mouth || {}
  const headPose = behavior.headPose || {}
  const quality = report.capture?.quality || {}
  const trend = (physiology.trend?.series || []).find(item => item.key === 'heart_rate')
  const trendValues = (trend?.points || []).map(point => ({
    value: finite(point?.value, point?.bpm, point?.y),
    offsetSec: finite(point?.offsetSec, point?.timeSec, point?.x)
  }))
  const stateSpectrum = report.profiles?.stateSpectrum?.dimensions || []
  const capability = report.profiles?.capability
  const burden = report.profiles?.burden
  const reportBasis = [
    ...textList(assessment.observations),
    ...textList(assessment.evidence),
    ...textList(visual.evidence),
    ...['eyeFatigue', 'expressionTension', 'motionStability', 'alertness']
      .flatMap(key => textList(visual[key]?.evidence))
  ]
  const storedBasis = [
    ...textList(parseJson(data.observationsJson)),
    ...textList(parseJson(data.evidenceJson))
  ]
  // “观察依据”只保留一个权威来源：优先正式报告快照，旧记录才回退数据库拆分字段。
  const basis = (reportBasis.length ? reportBasis : storedBasis)
    .filter((value, index, values) => values.indexOf(value) === index)
  const lifestyleAdvice = [
    ...textList(comprehensive.lifestyleAdvice),
    ...textList(parseJson(data.lifestyleAdviceJson)),
    ...textList(assessment.recommendations),
    ...textList(parseJson(data.recommendationsJson))
  ].filter((value, index, values) => values.indexOf(value) === index)
  const reportStatus = session?.status || report.status || data.validityStatus
  const physiologyRejected = physiology.status && physiology.status !== 'VALID'

  reportTime.value = data.measuredAt || data.createTime || reportTime.value
  getArchiveInfo(data.archiveId)
  reportData.value = {
    heartRate: finite(heartRate.bpm, data.heartRateBpm),
    pressure: {
      value: finite(assessment.stress?.score, data.stressScore),
      level: assessment.stress?.level || data.stressLevel || '暂不可用'
    },
    fatigue: {
      value: finite(assessment.fatigue?.score, data.fatigueScore),
      level: assessment.fatigue?.level || data.fatigueLevel || '暂不可用'
    },
    features: [
      { label: '眼部疲劳表现', value: finite(visual.eyeFatigue?.score, data.eyeFatigueScore) },
      { label: '表情紧张表现', value: finite(visual.expressionTension?.score, data.expressionTensionScore) },
      { label: '帧间姿态一致性', value: finite(visual.motionStability?.score, data.motionStabilityScore) },
      { label: '外观警觉表现', value: finite(visual.alertness?.score, data.alertnessScore) }
    ],
    radarData: [
      finite(visual.eyeFatigue?.score, data.eyeFatigueScore),
      finite(visual.alertness?.score, data.alertnessScore),
      finite(visual.motionStability?.score, data.motionStabilityScore),
      finite(visual.expressionTension?.score, data.expressionTensionScore)
    ],
    hrSeries: trendValues,
    telemetry: {
      signalQuality: percent(physiology.signalQualityScore ?? data.signalQualityScore),
      faceDetection: percent(quality.faceDetectionRatio),
      effectiveSkin: percent(quality.validRoiRatio)
    },
    capture: {
      durationSec: finite(report.capture?.video?.durationSec),
      fps: finite(report.capture?.video?.fps),
      frameCount: finite(report.capture?.video?.frameCount)
    },
    physiology: {
      hrv: {
        meanNn: formatValue(hrv.meanNnMs, ' ms'),
        rmssd: formatValue(hrv.rmssdMs, ' ms'),
        sdnn: formatValue(hrv.sdnnMs, ' ms'),
        pNN50: formatValue(hrv.pnn50Percent, '%'),
        lfhf: formatValue(hrv.lfHf),
        validBeatCount: formatValue(hrv.validBeatCount, ' 次', 0),
        windowSec: formatValue(hrv.windowSec, ' s'),
        confidence: formatConfidence(hrv.confidence)
      },
      pulseInterval: {
        std: formatValue(pulseInterval.stdMs, ' ms'),
        cv: formatValue(pulseInterval.cvPercent, '%'),
        validCount: formatValue(pulseInterval.validIntervalCount, ' 个', 0),
        confidence: formatConfidence(pulseInterval.confidence)
      },
      respiration: {
        rate: formatValue(respiration.ratePerMin, ' 次/分钟'),
        confidence: formatConfidence(respiration.confidence)
      },
      pulseAmplitude: {
        median: formatValue(pulseAmplitude.medianNormalized),
        cv: formatValue(pulseAmplitude.cvPercent, '%'),
        confidence: formatConfidence(pulseAmplitude.confidence)
      }
    },
    behavior: {
      blinkRate: formatValue(finite(eye.perclos, data.perclosPercent), '%'), blinkConf: formatConfidence(behavior.confidence ?? data.behaviorConfidence),
      blinkFreq: formatValue(finite(eye.blinkRatePerMin, data.blinkRatePerMin), ' 次/分钟'), blinkFreqConf: formatConfidence(behavior.confidence ?? data.behaviorConfidence),
      maxCloseEye: formatValue(finite(eye.longestClosureMs, data.longestEyeClosureMs), ' ms'), maxCloseEyeConf: formatConfidence(behavior.confidence ?? data.behaviorConfidence),
      longCloseEvent: formatValue(finite(eye.longClosureCount, data.longEyeClosureCount), ' 次', 0), longCloseEventConf: formatConfidence(behavior.confidence ?? data.behaviorConfidence),
      mouthOpen: formatValue(finite(percent(mouth.mouthOpenRatio), data.mouthOpenPercent), '%'), mouthOpenConf: formatConfidence(behavior.confidence ?? data.behaviorConfidence),
      yawnEvent: formatValue(finite(mouth.suspectedYawnCount, data.suspectedYawnCount), ' 次', 0), yawnEventConf: formatConfidence(behavior.confidence ?? data.behaviorConfidence),
      frontalFace: formatValue(finite(percent(headPose.frontalRatio), data.frontalRatioPercent), '%'), frontalFaceConf: formatConfidence(behavior.confidence ?? data.behaviorConfidence),
      headStability: formatValue(percent(headPose.stabilityScore ?? data.headPoseStabilityScore), ' 分'), headStabilityConf: formatConfidence(behavior.confidence ?? data.behaviorConfidence)
    },
    consensusList: (physiology.methods || []).map(method => ({
      algo: method.method,
      hr: formatValue(method.bpm, ' bpm'),
      snr: formatValue(method.snrDb, ' dB'),
      periodicity: formatValue(percent(method.periodicity), '%'),
      status: method.selected ? '已纳入' : '未纳入'
    })),
    spectrum: stateSpectrum.map(item => ({
      label: item.label || item.key,
      value: finite(item.value),
      confidence: finite(item.confidence)
    })),
    basis,
    advice: assessment.overall?.suggestion || comprehensive.autonomicObservation || '',
    assessment: {
      statusLabel: comprehensive.statusLabel || questionnaire.stateLabel || assessment.overall?.validityStatus || '暂不可用',
      summary: comprehensive.summary || assessment.overall?.conclusion || data.conclusion || '',
      autonomicObservation: comprehensive.autonomicObservation || '',
      dailyManifestations: comprehensive.dailyManifestations || '',
      lifestyleAdvice,
      disclaimer: assessment.disclaimer || data.disclaimer || ''
    },
    appReport: {
      status: reportStatus,
      limited: ['LOW_CONFIDENCE', 'FAILED', 'RETAKE_REQUIRED'].includes(reportStatus) || physiologyRejected,
      reviewRequired: Boolean(report.qualityReview?.required || report.qualityReview?.clientRppg?.clientReviewRequired || data.clientReviewRequired),
      localBpm: finite(report.qualityReview?.clientRppg?.localBpm, data.clientHeartRateBpm),
      serverBpm: finite(report.qualityReview?.clientRppg?.serverBpm, data.heartRateBpm),
      capability: profileForDisplay(capability),
      burden: profileForDisplay(burden),
      guidance: {
        summary: assessment.personalizedGuidance?.summary || '',
        followUp: assessment.personalizedGuidance?.followUp || '',
        actions: asArray(assessment.personalizedGuidance?.actions).map(action => ({
          label: action.title || action.code,
          value: action.detail || '',
          note: action.evidence || ''
        }))
      },
      limitations: textList(report.limitations),
      sessionId: session?.sessionId || data.sessionId,
      algorithm: session?.algorithmVersion || report.provenance?.analysisVersion || data.rppgAlgorithmVersion,
      createdAt: session?.createTime || data.measuredAt || data.createTime
    }
  }
}

const profileForDisplay = (profile) => {
  if (!profile) return null
  return {
    title: profile.title || '',
    description: profile.description || '',
    rows: asArray(profile.dimensions).map(item => ({
      label: item.label || item.key,
      value: finite(item.value),
      level: item.level || '',
      confidence: formatConfidence(item.confidence)
    }))
  }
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

<template>
  <div class="stress-fatigue-h5">
    <header class="page-header">
      <button class="back-button" type="button" aria-label="返回" @click="router.back()">
        <el-icon><ArrowLeft /></el-icon>
      </button>
      <div>
        <h1>{{ $t('route.stressFatigue') }}</h1>
        <p>身心状态健康参考报告</p>
      </div>
    </header>

    <details class="history-section" v-loading="listLoading">
      <summary class="section-heading">
        <div>
          <span class="eyebrow">HISTORY</span>
          <h2>检测记录 <span class="history-hint">点击切换</span></h2>
        </div>
        <span v-if="records.length" class="record-count">最近 {{ records.length }} 次</span>
      </summary>

      <div v-if="records.length" class="record-scroller">
        <button
          v-for="record in records"
          :key="record.checkupId"
          type="button"
          class="record-card"
          :class="{ active: record.checkupId === selectedCheckupId }"
          @click="selectRecord(record)"
        >
          <span class="record-time">{{ formatDateTime(record.measuredAt || record.createTime) }}</span>
          <span class="record-metrics">
            <span>心率 {{ metric(record.heartRateBpm, ' BPM') }}</span>
            <span>压力 {{ metric(record.stressScore) }}</span>
            <span>疲劳 {{ metric(record.fatigueScore) }}</span>
          </span>
        </button>
      </div>
      <el-empty v-else-if="!listLoading" description="暂无压力与疲劳检测记录" :image-size="72" />
    </details>

    <main v-if="records.length" class="report-shell" v-loading="detailLoading">
      <div v-if="reportData" class="report-content">
        <div class="report-time">报告时间：{{ formatDateTime(reportTime) }}</div>
        <ReportOverview :report="reportData" />
        <ResidentSpectrum :spectrum="reportData.spectrum" />
        <ResidentStateStory :report="reportData" />
        <SelfReportSummary :self-report="reportData.selfReport" />

        <div class="detail-heading">
          <span>DETAILED REPORT</span>
          <h2>专业数据与详细依据</h2>
          <p>以下保留测量数据、观察依据和完整建议</p>
        </div>

        <div class="summary-grid">
          <VitalSignal :heart-rate="reportData.heartRate" />
          <StateIndex :pressure="reportData.pressure" :fatigue="reportData.fatigue" :features="reportData.features" />
          <RadarCharts :radar-data="reportData.radarData" />
          <HeartRateLine :hr-series="reportData.hrSeries" />
        </div>

        <ObservationTelemetry
          :telemetry="reportData.telemetry"
          :capture="reportData.capture"
          :basis="reportData.basis"
          :advice="reportData.advice"
        />
        <PhysiologyGrid :physiology="reportData.physiology" :behavior="reportData.behavior" />
        <div class="wide-card"><ConsensusTable :consensus-list="reportData.consensusList" /></div>
        <StateSpectrum :spectrum="reportData.spectrum" />
        <AppReportSections :report="reportData.appReport">
          <template #assessment>
            <AssessmentSummary :assessment="reportData.assessment" />
          </template>
        </AppReportSections>
      </div>
      <el-empty v-else-if="!detailLoading" :description="detailError || '暂无可用报告'" />
    </main>
  </div>
</template>

<script setup>
import { ArrowLeft } from '@element-plus/icons-vue'
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { getStressFatigueRecentList, getStressFatigueReport } from '@/api/health/h5'
import { mapStressFatigueReport } from '@/views/health/details/stressFatigue/reportMapper'
import VitalSignal from '@/views/health/details/stressFatigue/components/VitalSignal.vue'
import StateIndex from '@/views/health/details/stressFatigue/components/StateIndex.vue'
import RadarCharts from '@/views/health/details/stressFatigue/components/RadarCharts.vue'
import HeartRateLine from '@/views/health/details/stressFatigue/components/HeartRateLine.vue'
import ObservationTelemetry from '@/views/health/details/stressFatigue/components/ObservationTelemetry.vue'
import PhysiologyGrid from '@/views/health/details/stressFatigue/components/PhysiologyGrid.vue'
import ConsensusTable from '@/views/health/details/stressFatigue/components/ConsensusTable.vue'
import StateSpectrum from '@/views/health/details/stressFatigue/components/StateSpectrum.vue'
import AssessmentSummary from '@/views/health/details/stressFatigue/components/AssessmentSummary.vue'
import AppReportSections from '@/views/health/details/stressFatigue/components/AppReportSections.vue'
import ReportOverview from '@/views/health/details/stressFatigue/components/ReportOverview.vue'
import ResidentSpectrum from '@/views/health/details/stressFatigue/components/ResidentSpectrum.vue'
import ResidentStateStory from '@/views/health/details/stressFatigue/components/ResidentStateStory.vue'
import SelfReportSummary from '@/views/health/details/stressFatigue/components/SelfReportSummary.vue'

const router = useRouter()
const records = ref([])
const selectedCheckupId = ref(null)
const reportData = ref(null)
const reportTime = ref('')
const detailError = ref('')
const listLoading = ref(true)
const detailLoading = ref(false)
let latestReportRequest = 0

const metric = (value, unit = '') => {
  const number = Number(value)
  return value !== null && value !== undefined && Number.isFinite(number) ? `${number.toFixed(1)}${unit}` : '—'
}

const formatDateTime = (value) => {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value).replace('T', ' ').slice(0, 19)
  const pad = number => String(number).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

const loadReport = async (checkupId) => {
  if (!checkupId) return
  const requestId = ++latestReportRequest
  detailLoading.value = true
  detailError.value = ''
  reportData.value = null
  try {
    const response = await getStressFatigueReport(checkupId)
    if (requestId !== latestReportRequest) return
    if (response.code !== 200 || !response.record) {
      detailError.value = response.msg || '未找到检测报告'
      return
    }
    const mapped = mapStressFatigueReport(response.record, response.analysisResult, response.data)
    reportTime.value = mapped.reportTime
    reportData.value = mapped.reportData
  } catch (error) {
    if (requestId !== latestReportRequest) return
    console.error('Failed to load H5 stress-fatigue report', error)
    detailError.value = '报告加载失败，请稍后重试'
  } finally {
    if (requestId === latestReportRequest) detailLoading.value = false
  }
}

const selectRecord = (record) => {
  if (!record?.checkupId || record.checkupId === selectedCheckupId.value) return
  selectedCheckupId.value = record.checkupId
  loadReport(record.checkupId)
}

onMounted(async () => {
  listLoading.value = true
  try {
    const response = await getStressFatigueRecentList(10)
    records.value = Array.isArray(response.data) ? response.data : []
    const latest = records.value.find(item => item.checkupId)
    if (latest) {
      selectedCheckupId.value = latest.checkupId
      await loadReport(latest.checkupId)
    }
  } catch (error) {
    console.error('Failed to load H5 stress-fatigue history', error)
    records.value = []
  } finally {
    listLoading.value = false
  }
})

onBeforeUnmount(() => {
  latestReportRequest += 1
})
</script>

<style scoped lang="scss">
.stress-fatigue-h5 {
  --rppg-primary: #0088a8;
  --rppg-primary-light: rgba(0, 136, 168, .1);
  --rppg-bg: #f5f7fa;
  --rppg-card-bg: #fff;
  --rppg-border: #dceef2;
  --rppg-text-main: #18354c;
  --rppg-text-secondary: #7b929f;
  --rppg-radius: 12px;

  min-height: 100vh;
  overflow-x: hidden;
  background: var(--rppg-bg);
  color: var(--rppg-text-main);
}

.page-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 18px 16px;
  background: linear-gradient(135deg, #078db0, #15a4c2);
  color: #fff;

  h1,
  p {
    margin: 0;
  }

  h1 {
    font-size: 21px;
  }

  p {
    margin-top: 4px;
    font-size: 12px;
    opacity: .8;
  }
}

.back-button {
  display: grid;
  width: 38px;
  height: 38px;
  flex: 0 0 auto;
  place-items: center;
  border: 1px solid rgba(255, 255, 255, .45);
  border-radius: 50%;
  background: rgba(255, 255, 255, .12);
  color: #fff;
  font-size: 21px;
}

.history-section,
.report-shell {
  margin: 12px;
}

.history-section {
  padding: 16px;
  border: 1px solid var(--rppg-border);
  border-radius: var(--rppg-radius);
  background: #fff;
}

.section-heading {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  cursor: pointer;
  list-style: none;

  &::-webkit-details-marker { display: none; }

  h2 {
    margin: 2px 0 0;
    font-size: 18px;
  }
}

.history-section[open] .section-heading { margin-bottom: 13px; }
.history-hint { margin-left: 6px; font-size: 11px; color: #617887; font-weight: normal; }
.detail-heading {
  padding: 20px 4px 4px;
  span { color: #0088a8; font-size: 10px; letter-spacing: 2px; }
  h2 { margin: 6px 0; font-size: 21px; }
  p { margin: 0; font-size: 12px; color: #617887; line-height: 1.7; }
}

.eyebrow,
.record-count {
  color: var(--rppg-primary);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1px;
}

.record-scroller {
  display: flex;
  gap: 10px;
  overflow-x: auto;
  padding: 2px 2px 7px;
  scroll-snap-type: x mandatory;
}

.record-card {
  display: flex;
  min-width: min(78vw, 310px);
  flex-direction: column;
  gap: 9px;
  scroll-snap-align: start;
  padding: 13px;
  border: 1px solid #deeaee;
  border-radius: 10px;
  background: #f9fcfd;
  color: var(--rppg-text-main);
  text-align: left;
  transition: border-color .2s, background-color .2s;

  &.active {
    border-color: var(--rppg-primary);
    background: rgba(0, 136, 168, .07);
    box-shadow: inset 3px 0 0 var(--rppg-primary);
  }
}

.record-time {
  font-size: 14px;
  font-weight: 700;
}

.record-metrics {
  display: flex;
  flex-wrap: wrap;
  gap: 5px 12px;
  color: #617887;
  font-size: 12px;
}

.report-shell {
  min-height: 220px;
}

.report-content {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 12px;
  padding-bottom: 24px;
}

.report-time {
  padding: 3px 3px 0;
  color: var(--rppg-text-secondary);
  font-size: 12px;
  text-align: right;
}

.summary-grid {
  display: grid;
  min-width: 0;
  grid-template-columns: 1fr;
  gap: 12px;
}

.wide-card {
  min-width: 0;
  overflow-x: auto;
}

:deep(.rppg-card) {
  min-width: 0;
  height: auto;
  padding: 16px;
  border: 1px solid var(--rppg-border);
  border-radius: var(--rppg-radius);
  background: var(--rppg-card-bg);
  box-shadow: 0 2px 10px rgba(20, 70, 88, .035);

  .card-header {
    margin-bottom: 4px;
    color: var(--rppg-primary);
    font-size: 10px;
    font-weight: 700;
    letter-spacing: .5px;
  }

  .card-title {
    margin-bottom: 14px;
    color: var(--rppg-text-main);
    font-size: 17px;
    font-weight: 700;
  }
}

:deep(.vital-card),
:deep(.radar-card),
:deep(.hr-line-card) {
  min-height: 285px;
}

:deep(.card-grid),
:deep(.physio-grid-container),
:deep(.metric-section-grid),
:deep(.metric-grid),
:deep(.behavior-grid),
:deep(.profile-grid),
:deep(.profile-list),
:deep(.action-grid) {
  grid-template-columns: minmax(0, 1fr) !important;
}

:deep(.spectrum-body) {
  flex-direction: column;
  gap: 14px;
}

:deep(.radar-col) {
  width: 100%;
  min-width: 0;
}

:deep(.radar-col .chart-container) {
  height: 290px;
}

:deep(.index-row) {
  align-items: flex-start !important;
  gap: 8px;
}

:deep(.index-label) {
  flex: 1;
  line-height: 1.45;
}

:deep(.feature-item .feat-name) {
  width: 90px !important;
}

:deep(.feature-item .feat-bar),
:deep(.bar-item .b-progress) {
  padding: 0 8px !important;
}

:deep(.bar-item .b-label) {
  width: 88px !important;
}

:deep(.consensus-card) {
  min-width: 620px;
}

@media (min-width: 720px) {
  .history-section,
  .report-shell {
    margin: 16px;
  }

  .summary-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>

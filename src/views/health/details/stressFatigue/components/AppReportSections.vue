<template>
  <div class="app-report-sections">
    <el-alert
      v-if="report.reviewRequired || report.limited"
      :title="report.reviewRequired ? '客户端与服务端结果需要复核' : '本次结果置信度有限'"
      :description="comparison"
      :type="report.reviewRequired ? 'warning' : 'info'"
      :closable="false"
      show-icon
    />

    <div v-if="report.capability || report.burden" class="profile-grid">
      <section v-if="report.capability" class="rppg-card profile-card capability-card">
        <div class="card-header">STATE CAPABILITY</div>
        <div class="card-title">{{ report.capability.title || '状态能力' }}</div>
        <p v-if="report.capability.description" class="card-description">{{ report.capability.description }}</p>
        <div class="profile-list">
          <div v-for="row in report.capability.rows" :key="row.label" class="profile-row">
            <div class="profile-heading">
              <span>{{ row.label }}</span>
              <strong>{{ displayScore(row.value) }}</strong>
            </div>
            <el-progress :percentage="profilePercent(row.value)" :show-text="false" color="#0088A8" :stroke-width="8" />
            <div class="profile-meta">
              <span>{{ levelText(row.level) }}</span>
              <span>可信度 {{ row.confidence || '—' }}</span>
            </div>
          </div>
        </div>
      </section>

      <section v-if="report.burden" class="rppg-card profile-card burden-card">
        <div class="card-header">OBSERVABLE BURDEN</div>
        <div class="card-title">{{ report.burden.title || '可见负荷' }}</div>
        <p v-if="report.burden.description" class="card-description">{{ report.burden.description }}</p>
        <div class="profile-list">
          <div v-for="row in report.burden.rows" :key="row.label" class="profile-row">
            <div class="profile-heading">
              <span>{{ row.label }}</span>
              <strong>{{ displayScore(row.value) }}</strong>
            </div>
            <el-progress :percentage="profilePercent(row.value)" :show-text="false" color="#e39a2d" :stroke-width="8" />
            <div class="profile-meta">
              <span>{{ levelText(row.level) }}</span>
              <span>可信度 {{ row.confidence || '—' }}</span>
            </div>
          </div>
        </div>
      </section>
    </div>

    <!-- 综合评估固定在画像之后、个性化行动建议之前。 -->
    <slot name="assessment" />

    <section
      v-if="report.guidance?.actions?.length || report.guidance?.summary || report.guidance?.followUp"
      class="rppg-card guidance-card"
    >
      <div class="card-header">PERSONALIZED GUIDANCE</div>
      <div class="card-title">个性化行动建议</div>
      <p v-if="report.guidance.summary" class="guidance-summary">{{ report.guidance.summary }}</p>
      <div v-if="report.guidance.actions.length" class="action-grid">
        <div v-for="(action, index) in report.guidance.actions" :key="`${index}-${action.label}`" class="action-item">
          <span class="action-index">{{ String(index + 1).padStart(2, '0') }}</span>
          <div>
            <strong>{{ action.label }}</strong>
            <p v-if="action.value">{{ action.value }}</p>
            <small v-if="action.note">依据：{{ action.note }}</small>
          </div>
        </div>
      </div>
      <div v-if="report.guidance.followUp" class="follow-up">后续关注：{{ report.guidance.followUp }}</div>
    </section>

    <div v-if="report.sessionId || report.algorithm || report.createdAt" class="report-meta">
      {{ [report.sessionId, report.algorithm, report.createdAt].filter(Boolean).join(' · ') }}
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  report: {
    type: Object,
    required: true
  }
})

const comparison = computed(() => {
  if (!props.report.reviewRequired) return '部分结果仅作健康参考，请结合自身感受理解。'
  const local = props.report.localBpm ?? '—'
  const server = props.report.serverBpm ?? '—'
  return `客户端心率 ${local} bpm，服务端心率 ${server} bpm`
})

const profilePercent = value => {
  const number = Number(value)
  return Number.isFinite(number) ? Math.max(0, Math.min(100, number)) : 0
}

const displayScore = value => {
  const number = Number(value)
  return Number.isFinite(number) ? number.toFixed(1) : '—'
}

const levelText = level => ({
  HIGH: '较高',
  MODERATE: '中等',
  MEDIUM: '中等',
  LOW: '较低'
}[String(level || '').toUpperCase()] || '参考值')
</script>

<style scoped lang="scss">
.app-report-sections {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.profile-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}

.profile-card {
  min-width: 0;
}

.card-description {
  margin: -8px 0 20px;
  color: var(--rppg-text-secondary);
  font-size: 13px;
  line-height: 1.6;
}

.profile-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px 22px;
}

.profile-row {
  min-width: 0;
  padding: 14px;
  border: 1px solid var(--rppg-border);
  border-radius: 7px;
  background: #f8fbfc;
}

.profile-heading,
.profile-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.profile-heading {
  margin-bottom: 9px;
  color: var(--rppg-text-main);
  font-size: 13px;

  strong {
    color: var(--rppg-primary);
    font-size: 17px;
  }
}

.burden-card .profile-heading strong {
  color: #c77800;
}

.profile-meta {
  margin-top: 7px;
  color: var(--rppg-text-secondary);
  font-size: 10px;
}

.guidance-summary {
  margin: -8px 0 18px;
  color: #606266;
  font-size: 13px;
  line-height: 1.7;
}

.action-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.action-item {
  display: grid;
  grid-template-columns: 34px minmax(0, 1fr);
  gap: 12px;
  padding: 16px;
  border: 1px solid var(--rppg-border);
  border-radius: 7px;
  background: linear-gradient(145deg, #fbfdfe, #f6fafb);

  strong {
    color: var(--rppg-text-main);
    font-size: 14px;
  }

  p {
    margin: 7px 0 0;
    color: #606266;
    font-size: 13px;
    line-height: 1.6;
  }

  small {
    display: block;
    margin-top: 8px;
    color: var(--rppg-text-secondary);
    line-height: 1.5;
  }
}

.action-index {
  display: flex;
  width: 30px;
  height: 30px;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: rgba(0, 136, 168, .1);
  color: var(--rppg-primary);
  font-size: 11px;
  font-weight: 700;
}

.follow-up {
  margin-top: 16px;
  padding: 12px 14px;
  border-left: 3px solid var(--rppg-primary);
  background: rgba(0, 136, 168, .06);
  color: #606266;
  font-size: 13px;
}

.report-meta {
  color: var(--rppg-text-secondary);
  text-align: center;
  font-size: 12px;
}

@media (max-width: 1400px) {
  .profile-grid,
  .profile-list,
  .action-grid {
    grid-template-columns: 1fr;
  }
}
</style>

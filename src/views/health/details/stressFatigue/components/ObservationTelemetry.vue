<template>
  <div class="rppg-card telemetry-card">
    <div class="card-grid">
      <section class="observation-panel">
        <div class="card-header">OBSERVATION BASIS</div>
        <div class="section-title">观察依据</div>
        <ul v-if="basis.length" class="basis-list">
          <li v-for="(item, index) in basis" :key="`${index}-${item}`">{{ item }}</li>
        </ul>
        <div v-else class="empty-text">暂无可用观察依据</div>
      </section>

      <section class="telemetry-panel">
        <div class="card-header">CAPTURE TELEMETRY</div>
        <div class="section-title">采集遥测</div>
        <div class="sub-text">服务端视频解析及完整采集过程的质量统计。</div>

        <div class="capture-stats">
          <div class="stat-item">
            <span>采集时长</span>
            <strong>{{ displayMetric(capture.durationSec, '秒') }}</strong>
          </div>
          <div class="stat-item">
            <span>平均帧率</span>
            <strong>{{ displayMetric(capture.fps, 'FPS') }}</strong>
          </div>
          <div class="stat-item">
            <span>有效帧数</span>
            <strong>{{ displayMetric(capture.frameCount, '帧', 0) }}</strong>
          </div>
        </div>

        <div class="telemetry-list">
          <div class="t-item">
            <div class="t-heading"><span>信号质量评分</span><strong>{{ displayPercent(telemetry.signalQuality) }}</strong></div>
            <el-progress :percentage="progressValue(telemetry.signalQuality)" :show-text="false" color="#0088A8" :stroke-width="7" />
          </div>
          <div class="t-item">
            <div class="t-heading"><span>人脸检出覆盖率</span><strong>{{ displayPercent(telemetry.faceDetection) }}</strong></div>
            <el-progress :percentage="progressValue(telemetry.faceDetection)" :show-text="false" color="#16a3c3" :stroke-width="7" />
          </div>
          <div class="t-item">
            <div class="t-heading"><span>有效皮肤区域覆盖率</span><strong>{{ displayPercent(telemetry.effectiveSkin) }}</strong></div>
            <el-progress :percentage="progressValue(telemetry.effectiveSkin)" :show-text="false" color="#44b6ce" :stroke-width="7" />
          </div>
        </div>

        <div class="action-hint">
          <span class="hint-label">行动建议</span>
          <p>{{ advice || '暂无可用行动建议' }}</p>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
defineProps({
  telemetry: {
    type: Object,
    default: () => ({})
  },
  capture: {
    type: Object,
    default: () => ({})
  },
  basis: {
    type: Array,
    default: () => []
  },
  advice: {
    type: String,
    default: ''
  }
})

const progressValue = (value) => {
  if (value === null || value === undefined || value === '') return 0
  const number = Number(value)
  return Number.isFinite(number) ? Math.max(0, Math.min(100, number)) : 0
}

const displayPercent = (value) => {
  if (value === null || value === undefined || value === '') return '—'
  const number = Number(value)
  return Number.isFinite(number) ? `${number.toFixed(1)}%` : '—'
}

const displayMetric = (value, unit, digits = 1) => {
  if (value === null || value === undefined || value === '') return '—'
  const number = Number(value)
  return Number.isFinite(number) ? `${number.toFixed(digits)} ${unit}` : '—'
}
</script>

<style lang="scss" scoped>
.telemetry-card {
  padding: 0;
  overflow: hidden;
}

.card-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(420px, .65fr);
}

.observation-panel,
.telemetry-panel {
  min-width: 0;
  padding: 24px;
}

.telemetry-panel {
  border-left: 1px solid var(--rppg-border);
  background: linear-gradient(145deg, #fbfdfe 0%, #f4fafc 100%);
}

.section-title {
  margin-bottom: 14px;
  color: var(--rppg-text-main);
  font-size: 17px;
  font-weight: 700;
}

.sub-text {
  margin: -8px 0 16px;
  color: var(--rppg-text-secondary);
  font-size: 12px;
}

.basis-list {
  margin: 0;
  padding-left: 22px;
  color: #606266;
  font-size: 13px;
  line-height: 1.75;

  li {
    margin-bottom: 9px;
    padding-left: 4px;

    &::marker {
      color: var(--rppg-primary);
    }
  }
}

.empty-text {
  color: var(--rppg-text-secondary);
  font-size: 13px;
}

.capture-stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 18px;
}

.stat-item {
  padding: 13px 12px;
  border: 1px solid var(--rppg-border);
  border-radius: 7px;
  background: #fff;

  span,
  strong {
    display: block;
  }

  span {
    margin-bottom: 6px;
    color: var(--rppg-text-secondary);
    font-size: 11px;
  }

  strong {
    color: var(--rppg-text-main);
    font-size: 15px;
  }
}

.telemetry-list {
  display: flex;
  flex-direction: column;
  gap: 13px;
}

.t-heading {
  display: flex;
  justify-content: space-between;
  margin-bottom: 6px;
  color: var(--rppg-text-main);
  font-size: 12px;

  strong {
    color: var(--rppg-primary);
  }
}

.action-hint {
  margin-top: 20px;
  padding: 14px 16px;
  border-left: 3px solid var(--rppg-primary);
  border-radius: 0 6px 6px 0;
  background: rgba(0, 136, 168, .06);

  .hint-label {
    color: var(--rppg-primary);
    font-size: 12px;
    font-weight: 700;
  }

  p {
    margin: 6px 0 0;
    color: #606266;
    font-size: 13px;
    line-height: 1.6;
  }
}

@media (max-width: 1400px) {
  .card-grid {
    grid-template-columns: 1fr;
  }

  .telemetry-panel {
    border-top: 1px solid var(--rppg-border);
    border-left: 0;
  }
}
</style>

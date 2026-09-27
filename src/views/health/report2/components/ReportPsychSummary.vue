<template>
  <section v-if="summary" class="psych-report-page">
    <div class="psych-report-header">
      <h1>AI 心理评测</h1>
      <span class="measurement-time">检测时间：{{ displayMeasuredAt }}</span>
    </div>

    <div class="summary-panel">
      <div class="panel-heading">
        <span class="heading-mark" aria-hidden="true"></span>
        <div>
          <h2>一眼看懂本次结果</h2>
          <p>仅展示心率、压力与疲劳三项关键参考</p>
        </div>
      </div>

      <div class="metric-grid">
        <div class="metric metric-heart">
          <div class="metric-ring">
            <span class="metric-icon" aria-hidden="true">♥</span>
            <strong>{{ summary.heartRate ?? '—' }}</strong>
            <small>bpm</small>
          </div>
          <h3>心率</h3>
          <p>{{ summary.heartRate === null ? '未获取' : '本次测得' }}</p>
        </div>
        <div class="metric metric-stress">
          <div class="metric-ring">
            <span class="metric-icon" aria-hidden="true">◎</span>
            <strong>{{ summary.stress ?? '—' }}</strong>
          </div>
          <h3>压力</h3>
          <p>{{ summary.stress === null ? '未获取' : '本次参考' }}</p>
        </div>
        <div class="metric metric-fatigue">
          <div class="metric-ring">
            <span class="metric-icon" aria-hidden="true">◕</span>
            <strong>{{ summary.fatigue ?? '—' }}</strong>
          </div>
          <h3>疲劳</h3>
          <p>{{ summary.fatigue === null ? '未获取' : '本次参考' }}</p>
        </div>
      </div>
    </div>

    <section class="trend-panel" aria-label="近期测量趋势">
      <div class="section-heading">
        <span class="section-number">02</span>
        <div>
          <h2>近期变化</h2>
          <p>最多展示最近六次测量，从左到右由早到晚</p>
        </div>
      </div>
      <div v-if="trend.length > 1" class="trend-content">
        <div class="heart-trend">
          <div class="trend-label">心率 <span>次 / 分钟</span></div>
          <svg v-if="heartPoints.length > 1" viewBox="0 0 600 84" preserveAspectRatio="none" role="img" aria-label="近期心率趋势图">
            <line x1="20" y1="64" x2="580" y2="64" class="chart-baseline" />
            <polyline :points="heartLine" class="chart-line" />
            <circle v-for="(point, index) in heartPoints" :key="index" :cx="point.x" :cy="point.y" r="4" class="chart-point" />
          </svg>
          <p v-else class="chart-empty">至少两次有效心率测量后显示曲线</p>
          <div class="trend-dates"><span>{{ dateLabel(trend[0].measuredAt) }}</span><span>{{ dateLabel(trend[trend.length - 1].measuredAt) }}</span></div>
        </div>
        <div class="level-trends">
          <div class="level-row">
            <span>压力</span>
            <div class="level-markers">
              <span v-for="(item, index) in trend" :key="index" :class="levelClass(item.stress)">{{ item.stress || '—' }}</span>
            </div>
          </div>
          <div class="level-row">
            <span>疲劳</span>
            <div class="level-markers">
              <span v-for="(item, index) in trend" :key="index" :class="levelClass(item.fatigue)">{{ item.fatigue || '—' }}</span>
            </div>
          </div>
        </div>
      </div>
      <p v-else class="trend-empty">目前只有一次可用测量，完成更多评测后可查看变化。</p>
    </section>

    <section class="ai-panel" aria-label="AI 解读与建议">
      <div class="section-heading">
        <span class="section-icon ai-icon" aria-hidden="true">
          <svg viewBox="0 0 32 32" fill="none" focusable="false">
            <path d="M16 6.5c-2.5-1.8-6-.2-6.2 2.9-3 .5-4.5 4-2.3 6.2-2.2 2.4-.7 5.7 2.3 6.2.2 3.1 3.7 4.7 6.2 2.9V6.5Z" />
            <path d="M16 6.5c2.5-1.8 6-.2 6.2 2.9 3 .5 4.5 4 2.3 6.2 2.2 2.4.7 5.7-2.3 6.2-.2 3.1-3.7 4.7-6.2 2.9V6.5Z" />
            <path d="M10.5 14.5c2.3-.3 3.6.5 5.5 2m5.5-2c-2.3-.3-3.6.5-5.5 2M11 21c1.8-1 3.4-.4 5 .8m5- .8c-1.8-1-3.4-.4-5 .8" />
            <circle cx="16" cy="16.5" r="1.5" class="icon-node" />
          </svg>
        </span>
        <div>
          <h2>AI 解读与建议</h2>
          <p>摘录本次状态观察与可执行建议</p>
        </div>
      </div>
      <div v-if="insight?.summary" class="ai-observation">
        <span v-if="insight.status" class="ai-status">{{ insight.status }}</span>
        <p class="ai-summary">{{ insight.summary }}</p>
      </div>
      <p v-else class="ai-empty">本次暂无可引用的 AI 状态解读，请以测量摘要为参考。</p>
      <p v-if="insight?.context" class="ai-context"><strong>近期感受</strong>{{ insight.context }}</p>
      <ol v-if="insight?.advice?.length" class="ai-advice">
        <li v-for="(item, index) in insight.advice" :key="index"><span>{{ String(index + 1).padStart(2, '0') }}</span>{{ item }}</li>
      </ol>
    </section>

    <div class="report-note">
      <span class="note-dot" aria-hidden="true"></span>
      <p>本结果基于本次影像测量，仅供健康提示参考，不构成医疗或心理诊断。</p>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  summary: { type: Object, default: null },
  trend: { type: Array, default: () => [] },
  insight: { type: Object, default: null }
})

const heartPoints = computed(() => {
  const values = props.trend.map(item => item.heartRate).filter(value => Number.isFinite(value))
  if (values.length < 2) return []
  const minimum = Math.min(...values)
  const span = Math.max(10, Math.max(...values) - minimum)
  return props.trend.flatMap((item, index) => Number.isFinite(item.heartRate) ? [{
    x: 20 + index * 560 / (props.trend.length - 1),
    y: 58 - (item.heartRate - minimum) / span * 38
  }] : [])
})

const heartLine = computed(() => heartPoints.value.map(point => `${point.x},${point.y}`).join(' '))
const displayMeasuredAt = computed(() => {
  const raw = props.summary?.measuredAt
  if (!raw) return '未记录'
  const match = String(raw).match(/^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2}:\d{2})/)
  return match ? `${match[1]} ${match[2]}` : String(raw)
})
const dateLabel = value => String(value || '').slice(5, 10).replace('-', '/') || '—'
const levelClass = value => ({ 低: 'level-low', 中等: 'level-medium', 高: 'level-high' }[value] || 'level-missing')
</script>

<style scoped>
.psych-report-page {
  box-sizing: border-box;
  width: 210mm;
  min-height: 297mm;
  margin: 10px;
  padding: 0 20px;
  position: relative;
  color: #17354b;
  background: #fff;
  border: 1px solid #ccc;
  overflow: hidden;
  break-after: page;
  page-break-after: always;
}

.psych-report-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6mm;
}

h1 {
  margin: 0.67em 0;
  color: #333;
  font-size: 2em;
  font-weight: bold;
}

.measurement-time {
  color: #999;
  font-size: 14px;
  white-space: nowrap;
}

.summary-panel {
  margin-top: 8mm;
  padding: 5mm 7mm 6mm;
  border: 1px solid #d8eaf1;
  border-radius: 18px;
  background: #fff;
  box-shadow: 0 9px 30px rgba(19, 91, 132, .07);
}

.panel-heading {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.heading-mark {
  width: 4px;
  height: 29px;
  border-radius: 3px;
  background: linear-gradient(#1aaac7, #8e7ce7);
}

.panel-heading h2 {
  margin: 0;
  font-size: 18px;
}

.panel-heading p {
  margin: 5px 0 0;
  color: #7190a0;
  font-size: 13px;
}

.metric-grid {
  display: flex;
  justify-content: space-around;
  gap: 5mm;
  margin-top: 7mm;
}

.metric {
  flex: 1;
  text-align: center;
}

.metric-ring {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 30mm;
  height: 30mm;
  margin: auto;
  border-radius: 50%;
  border: 4px solid var(--metric-color);
  outline: 7px solid var(--metric-halo);
  background: #fff;
}

.metric-heart { --metric-color: #18abc9; --metric-halo: #e8f7fb; }
.metric-stress { --metric-color: #7d76df; --metric-halo: #f0effe; }
.metric-fatigue { --metric-color: #e5a445; --metric-halo: #fdf4e6; }

.metric-icon {
  color: var(--metric-color);
  font-size: 15px;
  line-height: 1;
}

.metric-ring strong {
  margin-top: 2mm;
  font-size: 23px;
  line-height: 1.2;
}

.metric-ring small {
  color: #60859a;
  font-size: 11px;
}

.metric h3 {
  margin: 5mm 0 1mm;
  font-size: 17px;
}

.metric p {
  margin: 0;
  color: #7190a0;
  font-size: 13px;
}

.trend-panel,
.ai-panel {
  margin-top: 6mm;
  padding: 5mm 7mm;
  border: 1px solid #d8eaf1;
  border-radius: 14px;
  background: #fff;
  break-inside: avoid;
}

.section-heading {
  display: flex;
  align-items: center;
  gap: 9px;
}

.section-number {
  display: grid;
  place-items: center;
  flex: none;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #dff5f9;
  color: #099cba;
  font-size: 12px;
  font-weight: 700;
}

.section-icon { display: grid; place-items: center; flex: none; width: 28px; height: 28px; border-radius: 50%; }
.ai-icon { color: #7668d5; background: #eeedff; }
.section-icon svg { width: 22px; height: 22px; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
.section-icon .icon-node { fill: currentColor; stroke: none; }
.section-heading h2 { margin: 0; font-size: 17px; }
.section-heading p { margin: 2px 0 0; color: #7290a0; font-size: 11px; }

.trend-content { margin-top: 3mm; }
.heart-trend { padding: 2mm 4mm; background: #f3fafc; border-radius: 9px; }
.trend-label { font-size: 13px; font-weight: 700; }
.trend-label span { font-size: 11px; font-weight: 400; color: #7290a0; }
.heart-trend svg { display: block; width: 100%; height: 15mm; overflow: visible; }
.chart-baseline { stroke: #cddfe8; stroke-width: 1.5; }
.chart-line { fill: none; stroke: #11abc7; stroke-width: 3.5; stroke-linecap: round; stroke-linejoin: round; }
.chart-point { fill: #fff; stroke: #0ca2bf; stroke-width: 3; }
.chart-empty { margin: 5mm 0; color: #8297a2; font-size: 12px; }
.trend-dates { display: flex; justify-content: space-between; color: #7490a0; font-size: 11px; }

.level-trends { display: grid; gap: 2mm; margin-top: 3mm; }
.level-row { display: flex; align-items: center; gap: 5mm; font-size: 12px; font-weight: 700; }
.level-row > span { width: 9mm; flex: none; }
.level-markers { display: flex; flex: 1; gap: 2mm; }
.level-markers span { flex: 1; min-width: 0; padding: 1mm 0; text-align: center; border-radius: 12px; font-size: 11px; font-weight: 500; }
.level-low { color: #078da8; background: #e5f7fa; }
.level-medium { color: #9b70c2; background: #f1eafb; }
.level-high { color: #b57923; background: #fff1dc; }
.level-missing { color: #91a4ae; background: #f2f5f6; }
.trend-empty { margin: 5mm 0 0; color: #7a929e; font-size: 12px; }

.ai-panel { border-color: #e2def9; background: #fdfcff; }
.ai-observation { display: flex; align-items: flex-start; gap: 3mm; margin-top: 4mm; }
.ai-status { flex: none; padding: 1px 7px; border-radius: 10px; color: #8b641f; background: #fff1d5; font-size: 11px; line-height: 1.7; }
.ai-summary { margin: 0; color: #2f5066; font-size: 13px; line-height: 1.6; }
.ai-empty { margin: 4mm 0 0; color: #8494a0; font-size: 12px; }
.ai-context { display: flex; gap: 3mm; margin: 2mm 0 0; color: #557084; font-size: 12px; line-height: 1.5; }
.ai-context strong { flex: none; color: #42667e; }
.ai-advice { display: grid; gap: 2mm; margin: 3mm 0 0; padding: 0; list-style: none; }
.ai-advice li { display: flex; align-items: baseline; gap: 3mm; font-size: 12px; line-height: 1.5; color: #405d70; overflow-wrap: anywhere; }
.ai-advice span { flex: none; color: #776ad4; font-weight: 700; }

.report-note {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-top: 5mm;
  padding: 3mm 5mm;
  border-radius: 10px;
  background: #edf7fb;
  color: #48697d;
  font-size: 11px;
  line-height: 1.8;
}

.report-note p { margin: 0; }
.note-dot {
  flex: none;
  width: 7px;
  height: 7px;
  margin-top: 8px;
  border-radius: 50%;
  background: #21b0c8;
}

@media print {
  .psych-report-page {
    width: 190mm;
    min-height: 277mm;
    margin: 0;
    padding: 0 20px;
    box-shadow: none;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .summary-panel { margin-top: 4mm; padding: 4mm 7mm; }
  .metric-grid { margin-top: 5mm; }
  .metric-ring { width: 27mm; height: 27mm; }
  .metric h3 { margin-top: 4mm; }
  .trend-panel, .ai-panel { margin-top: 4mm; padding: 4mm 7mm; }
  .heart-trend svg { height: 12mm; }
  .report-note { margin-top: 4mm; }
}
</style>

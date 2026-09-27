<template>
  <section class="report-overview" aria-label="本次压力与情绪状态观察">
    <header class="overview-header">
      <div>
        <span class="eyebrow">MIND & BODY · HEALTH INSIGHT</span>
        <h2>压力与情绪线索，一目了然</h2>
        <p>先看本次观察结论，再了解依据与调整方向</p>
      </div>
      <span class="reference-tag"><i aria-hidden="true" />健康提示 · 非诊断</span>
    </header>

    <p v-if="limited" class="quality-note" role="status">
      {{ report.assessment?.statusCode === 'INSUFFICIENT_EVIDENCE' ? (report.selfReport?.statusLabel ? '本次压力与情绪状态观察证据不足，建议复测；问卷自评请单独查看。' : '本次压力与情绪状态观察证据不足，建议复测。') : report.appReport?.reviewRequired ? '本次测量结果需要复核，请结合详细报告理解。' : '本次部分测量数据不足，以下内容仅供参考。' }}
    </p>

    <div class="instrument-panel">
      <div class="conclusion-orbit">
        <div class="orbit-ticks" aria-hidden="true" />
        <div class="orbit-track" aria-hidden="true" />
        <div class="conclusion-core">
          <span class="core-label">压力与情绪状态观察</span>
          <h3>{{ status }}</h3>
          <span class="core-divider" aria-hidden="true" />
          <p>{{ summary }}</p>
          <span class="core-caption">视频可见表现 · 生理参考<span v-if="report.selfReport?.statusLabel">；问卷自评单独展示</span></span>
        </div>
      </div>

      <div
        v-for="(item, index) in metrics"
        :key="item.label"
        class="metric-node"
        :class="`node-${index + 1}`"
        :style="{ '--node-color': item.color }"
      >
        <div class="metric-dial">
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle class="dial-track" cx="60" cy="60" r="53" />
            <circle class="dial-outline" cx="60" cy="60" r="59" />
            <circle class="dial-arc" cx="60" cy="60" r="53" />
          </svg>
          <HealthGlyph :kind="item.icon" :color="item.color" :size="34" :glow="item.attention" />
          <span class="metric-label">{{ item.label }}</span>
          <strong>{{ item.value.toFixed(1) }}</strong>
          <span class="metric-unit">{{ item.unit }}</span>
        </div>
        <span class="metric-caption">{{ item.caption }}</span>
      </div>
    </div>

    <div class="overview-bottom">
      <section class="insight-section">
        <h3><HealthGlyph kind="eye" color="#0aa6c2" :size="38" /> 为什么这样判断</h3>
        <ul v-if="observations.length" class="observation-list">
          <li v-for="(item, index) in observations" :key="index">
            <span class="observation-number">{{ String(index + 1).padStart(2, '0') }}</span>
            <details v-if="item.full !== item.short" class="expandable-copy">
              <summary>{{ item.short }}<span class="read-more read-more-expand">展开</span><span class="read-more read-more-collapse">折叠</span></summary>
              <p>{{ item.full }}</p>
            </details>
            <p v-else>{{ item.short }}</p>
          </li>
        </ul>
        <p v-else class="empty-copy">本次暂无可用的通俗观察说明，可继续查看下方详细数据。</p>
      </section>

      <section class="insight-section action-section">
        <h3><HealthGlyph kind="compass" color="#7868d8" :size="38" /> 建议您优先这样做</h3>
        <ol v-if="actions.length" class="action-list">
          <li v-for="(item, index) in priorityActions" :key="index">
            <span class="action-number">{{ String(index + 1).padStart(2, '0') }}</span>
            <details v-if="item.full !== item.short" class="expandable-copy">
              <summary>{{ item.short }}<span class="read-more read-more-expand">展开</span><span class="read-more read-more-collapse">折叠</span></summary>
              <p>{{ item.full }}</p>
            </details>
            <p v-else>{{ item.short }}</p>
          </li>
        </ol>
        <details v-if="remainingActions.length" class="more-actions">
          <summary>查看其余 {{ remainingActions.length }} 条建议</summary>
          <ol class="action-list">
            <li v-for="(item, index) in remainingActions" :key="index">
              <span class="action-number">{{ String(index + 4).padStart(2, '0') }}</span>
              <p>{{ item.full }}</p>
            </li>
          </ol>
        </details>
        <a v-if="report.assessment?.lifestyleAdvice?.length" class="full-assessment-link" href="#full-ai-assessment">查看完整 AI 评估原文</a>
        <p v-if="!actions.length" class="empty-copy">本次暂无个性化建议，请结合自身感受查看详细报告。</p>
      </section>
    </div>

    <footer class="overview-footer">
      <span class="footer-mark" aria-hidden="true">///</span>
      本次结果仅作健康提示参考，不构成医疗或心理诊断
    </footer>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import HealthGlyph from './HealthGlyph.vue'

const props = defineProps({ report: { type: Object, required: true } })
const limited = computed(() => props.report.appReport?.limited || props.report.appReport?.reviewRequired || props.report.assessment?.statusCode === 'INSUFFICIENT_EVIDENCE')

// 首屏只改变表达和层级，所有数值仍来自原有报告展示模型。
const numeric = value => value === null || value === undefined || value === '' || !Number.isFinite(Number(value))
  ? null : Number(value)
const levelText = value => ({ LOW: '较低', MODERATE: '中等', MEDIUM: '中等', HIGH: '较高' }[String(value).toUpperCase()] || '')
const technicalTerms = /\b(?:POS|CHROM|LGI|PBV|OMIT|PERCLOS|RMSSD|SDNN|pNN50|LF\s*\/\s*HF|ROI|SNR|rPPG|HRV|confidence|bpm)\b|置信度|信噪比|算法|关键帧|Q\d+/i

const plainSentences = value => typeof value === 'string'
  ? value.replace(/\*\*|#{1,6}\s*/g, '').split(/(?<=[。！？；;\n])/).map(text => text.trim()).filter(text => text && !technicalTerms.test(text))
  : []

const excerpt = (text, limit) => {
  if (text.length <= limit) return text
  const sentences = text.match(/[^。！？；;]+[。！？；;]?/g) || []
  let result = ''
  for (const sentence of sentences) {
    if ((result + sentence).length > limit) break
    result += sentence
  }
  return result || `${text.slice(0, limit)}…`
}

const status = computed(() => {
  const observationLabels = {
    STABLE: '本次状态平稳', STRESS_SIGNS: '有压力迹象',
    PROMINENT_STRESS_SIGNS: '压力迹象较明显', INSUFFICIENT_EVIDENCE: '证据不足'
  }
  if (observationLabels[props.report.assessment?.statusCode]) return observationLabels[props.report.assessment.statusCode]
  const value = props.report.assessment?.statusLabel
  const labels = {
    NORMAL: '状态平稳', MILD_STRESS_LOAD: '轻度压力负荷',
    MODERATE_STRESS_LOAD: '中度压力负荷', HIGH_STRESS_LOAD: '较高压力负荷',
    HIGH_EMOTIONAL_RISK: '建议关注情绪状态'
  }
  if (labels[value]) return labels[value]
  if (typeof value === 'string' && /[\u4e00-\u9fff]/.test(value) && value !== '暂不可用') return value
  return '证据不足'
})

const summary = computed(() => {
  const sentences = plainSentences(props.report.assessment?.summary)
  if (sentences.length) return excerpt(sentences.join(''), 86)
  const evidence = plainSentences(props.report.basis?.[0])
  return evidence.length ? excerpt(evidence[0], 86)
    : '本次未生成清晰的文字依据，请查看下方可见表现与生理参考。'
})

const metrics = computed(() => {
  const report = props.report
  const feature = label => numeric(report.features?.find(item => item.label === label)?.value)
  return [
    { label: '心率', value: numeric(report.heartRate), unit: '次 / 分钟', caption: '本次测量参考', color: '#08a9c4', icon: 'heart' },
    { label: '压力表现', value: numeric(report.pressure?.value), unit: '参考分', caption: levelText(report.pressure?.level) || '生理参考', color: '#e39a2d', icon: 'brain', attention: report.pressure?.level === 'HIGH' },
    { label: '疲劳表现', value: numeric(report.fatigue?.value), unit: '参考分', caption: levelText(report.fatigue?.level) || '生理参考', color: '#e39a2d', icon: 'moon', attention: report.fatigue?.level === 'HIGH' },
    { label: '表情紧张', value: feature('表情紧张表现'), unit: '参考分', caption: '本次视觉观察', color: '#7868d8', icon: 'spark' },
    { label: '姿态一致', value: feature('帧间姿态一致性'), unit: '参考分', caption: '本次视觉观察', color: '#2ca881', icon: 'posture' },
    { label: '外观警觉', value: feature('外观警觉表现'), unit: '参考分', caption: '本次视觉观察', color: '#1688c8', icon: 'focus' }
  ].filter(item => item.value !== null)
})

const observations = computed(() => [...new Set((props.report.basis || []).flatMap(plainSentences))]
  .slice(0, 3).map(text => ({ short: excerpt(text, 52), full: text })))

const actions = computed(() => {
  const guidance = props.report.appReport?.guidance?.actions || []
  const candidates = [
    ...guidance.map(item => ({ title: item.label, full: [item.label, item.value].filter(Boolean).join('：'), source: 'guidance' })),
    ...(props.report.assessment?.lifestyleAdvice || []).map(text => ({ full: text, source: 'assessment' }))
  ]
  const seen = new Set()
  return candidates.filter(item => {
    if (typeof item.full !== 'string' || (item.source === 'guidance' && technicalTerms.test(item.full)) || seen.has(item.full)) return false
    seen.add(item.full)
    return Boolean(item.full.trim())
  }).map(item => ({ short: excerpt(item.title || item.full, 42), full: item.full }))
})
const priorityActions = computed(() => actions.value.slice(0, 3))
const remainingActions = computed(() => actions.value.slice(3))
</script>

<style scoped lang="scss">
.report-overview {
  --hud-cyan: #6ee8f5;
  position: relative;
  isolation: isolate;
  overflow: hidden;
  padding: 32px 36px 18px;
  border: 1px solid #477b9a;
  border-radius: 22px 4px 22px 4px;
  color: #f3f9ff;
  background: radial-gradient(ellipse at 96% 0, #0b545e80, transparent 50%),
    radial-gradient(ellipse at 5% 70%, #4c328438, transparent 45%), #08182c;
  box-shadow: 0 16px 44px #0b233329, inset 0 0 60px #168aa00a;
  font-family: inherit;

  &::before {
    position: absolute;
    z-index: -1;
    inset: 0;
    content: '';
    opacity: .22;
    background-image: linear-gradient(#51b8d319 1px, transparent 1px), linear-gradient(90deg, #51b8d319 1px, transparent 1px);
    background-size: 36px 36px;
    pointer-events: none;
  }

}

.overview-header {
  display: flex;
  justify-content: space-between;
  gap: 20px;
  align-items: flex-start;

  .eyebrow { font-size: 10px; letter-spacing: 2.5px; color: #86bece; }
  h2 { margin: 9px 0; font-size: clamp(24px, 2.7vw, 34px); font-weight: 650; letter-spacing: 2px; color: #f3f9ff; }
  p { margin: 0; font-size: 14px; color: #b2c8d9; line-height: 1.7; }
}

.reference-tag {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border: 1px solid #559aaa70;
  border-radius: 30px;
  color: #c5f8f1;
  font-size: 12px;
  i { width: 5px; height: 5px; background: #70e5ce; border-radius: 50%; box-shadow: 0 0 8px #70e5ce; }
}

.quality-note { margin: 20px 0 0; padding: 10px 14px; border-left: 2px solid #ffbb68; color: #ffd59e; background: #ffbb6810; font-size: 14px; line-height: 1.7; }

.instrument-panel {
  position: relative;
  display: grid;
  grid-template-columns: minmax(120px, 1fr) minmax(310px, 440px) minmax(120px, 1fr);
  grid-template-rows: repeat(3, auto);
  align-items: center;
  justify-items: center;
  gap: 10px 36px;
  max-width: 1040px;
  margin: 26px auto 30px;
}

.conclusion-orbit {
  position: relative;
  grid-column: 2;
  grid-row: 1 / 4;
  width: 100%;
  aspect-ratio: 1;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: radial-gradient(circle, #14314b80 40%, #0c1e32 59%, #4fccff12 62%, transparent 68%);

  &::before, &::after { position: absolute; content: ''; border-radius: 50%; pointer-events: none; }
  &::before { inset: 6%; border: 1px solid #719cd563; box-shadow: 0 0 20px #359af51a, inset 0 0 24px #359af515; }
  &::after { inset: 11%; border: 1px solid #65daef50; border-right-color: #ffbb6880; border-bottom-color: #bc9aff80; }
}

.orbit-track {
  position: absolute;
  inset: 3%;
  border: 3px solid transparent;
  border-top-color: #63d9ff;
  border-right-color: #ffbb68;
  border-bottom-color: #a797ff;
  border-left-color: #4489e8;
  border-radius: 50%;
  opacity: .8;
  box-shadow: 0 0 15px #61cdff30;
}

.orbit-ticks {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: repeating-conic-gradient(from 0deg, #77bee990 0deg 1deg, transparent 1deg 6deg);
  mask: radial-gradient(transparent 68%, #000 68.3% 70%, transparent 70.3%);
  -webkit-mask: radial-gradient(transparent 68%, #000 68.3% 70%, transparent 70.3%);
}

.conclusion-core {
  position: relative;
  z-index: 1;
  width: 69%;
  padding: 26px 0;
  text-align: center;
  .core-label { font-size: 13px; color: #94c4d7; letter-spacing: 3px; }
  h3 { margin: 15px 0 12px; color: #fff; font-size: clamp(24px, 2.8vw, 36px); line-height: 1.4; font-weight: 650; overflow-wrap: anywhere; text-shadow: 0 0 20px #89d5ff30; }
  p { margin: 14px 0; color: #d0e1ed; font-size: 15px; line-height: 1.85; overflow-wrap: anywhere; }
  .core-divider { display: block; height: 2px; width: 42px; margin: auto; background: linear-gradient(90deg, #6ddaff, #bd9aff); }
  .core-caption { display: block; color: #91b3c5; font-size: 10px; line-height: 1.7; }
}

.metric-node {
  position: relative;
  width: 132px;
  text-align: center;
  &::after { position: absolute; content: ''; width: 40px; height: 1px; top: 60px; background: linear-gradient(90deg, var(--node-color), transparent); opacity: .35; }
  &.node-1, &.node-3, &.node-5 { grid-column: 1; &::after { left: 100%; } }
  &.node-2, &.node-4, &.node-6 { grid-column: 3; &::after { right: 100%; transform: rotate(180deg); } }
  &.node-1, &.node-2 { grid-row: 1; }
  &.node-3, &.node-4 { grid-row: 2; }
  &.node-5, &.node-6 { grid-row: 3; }
  &.node-1, &.node-5 { transform: translateX(26px); }
  &.node-2, &.node-6 { transform: translateX(-26px); }
}

.metric-dial {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  aspect-ratio: 1;
  background: radial-gradient(circle, #2b52632b, transparent 65%);
  svg { position: absolute; inset: 0; width: 100%; height: 100%; fill: none; pointer-events: none; transform: rotate(-70deg); }
  .dial-track { stroke: #84a9c12e; stroke-width: 3; }
  .dial-outline { stroke: var(--node-color); stroke-width: .6; opacity: .4; stroke-dasharray: 80 12 24 9; }
  // 装饰弧线不映射分数，避免把心率或不同含义的分数当成同一种进度。
  .dial-arc { stroke: var(--node-color); stroke-width: 3; stroke-dasharray: 244 89; }
  .metric-label { font-size: 14px; color: #e8f2fa; }
  strong { margin: 2px 0; font-size: 30px; font-weight: 600; line-height: 1.2; color: var(--node-color); font-variant-numeric: tabular-nums; }
  .metric-unit { color: #adc5d6; font-size: 11px; }
}

.metric-caption { display: block; margin-top: 4px; color: #b9cbdb; font-size: 12px; line-height: 1.6; }

.overview-bottom { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; padding: 24px 0 12px; border-top: 1px solid #4d82904d; }
.insight-section {
  min-width: 0;
  h3 { display: flex; align-items: center; gap: 10px; margin: 0 0 18px; color: #edf6ff; font-size: 19px; font-weight: 600; }
  h3 > span { color: #7adfd9; font-size: 25px; }
}
.action-section { border-left: 1px solid #6080954d; padding-left: 32px; }
.observation-list, .action-list { list-style: none; padding: 0; margin: 0; display: grid; gap: 14px; }
.observation-list li, .action-list li { display: flex; gap: 12px; align-items: baseline; color: #d5e4ef; font-size: 15px; line-height: 1.8; }
.observation-list p, .action-list p { margin: 0; }
.observation-dot { width: 6px; height: 6px; flex: 0 0 6px; background: #6cdddf; transform: rotate(45deg); }
.action-number { color: #9feee4; font-size: 13px; letter-spacing: 1px; flex: 0 0 25px; font-variant-numeric: tabular-nums; }
.expandable-copy { min-width: 0; overflow-wrap: anywhere; summary { cursor: pointer; list-style: none; } summary::-webkit-details-marker { display: none; } p { margin-top: 8px; color: #b0c8d9; } }
.read-more { display: inline-block; margin-left: 8px; color: #73dee2; font-size: 11px; }
.read-more-collapse { display: none; }
.expandable-copy[open] .read-more-expand { display: none; }
.expandable-copy[open] .read-more-collapse { display: inline-block; }
.more-actions { margin-top: 16px; }
.more-actions > summary { display: inline-flex; align-items: center; padding: 5px 12px; border: 1px solid currentColor; border-radius: 18px; color: #0789a3; cursor: pointer; font-size: 13px; list-style: none; }
.more-actions > summary::-webkit-details-marker { display: none; }
.more-actions[open] > summary { display: none; }
.more-actions .action-list li { align-items: flex-start; }
.full-assessment-link { display: inline-block; margin-top: 13px; color: #0789a3; font-size: 13px; text-decoration: underline; text-underline-offset: 3px; }
.empty-copy { color: #adc3d5; font-size: 14px; line-height: 1.8; }
.overview-footer { display: flex; justify-content: center; gap: 12px; margin-top: 20px; padding-top: 16px; border-top: 1px solid #486b803b; color: #9eb8ca; font-size: 12px; line-height: 1.8; text-align: center; }
.footer-mark { color: #7ed8e0; letter-spacing: 2px; }

@media (max-width: 900px) {
  .report-overview { padding: 24px 22px 18px; }
  .instrument-panel { gap: 12px; grid-template-columns: 108px minmax(270px, 1fr) 108px; }
  .metric-node { width: 108px; &::after { width: 15px; } }
  .metric-node.node-1, .metric-node.node-2, .metric-node.node-5, .metric-node.node-6 { transform: none; }
  .metric-dial strong { font-size: 26px; }
  .conclusion-core p { font-size: 13px; }
  .conclusion-core h3 { font-size: 26px; }
  .overview-header { flex-wrap: wrap; gap: 12px; }
}

@media (max-width: 600px) {
  .report-overview { padding: 22px 16px 16px; border-radius: 18px 3px 18px 3px; }
  .overview-header .eyebrow { font-size: 9px; letter-spacing: 1.7px; }
  .overview-header h2 { font-size: 25px; letter-spacing: 1px; }
  .overview-header p { font-size: 12px; }
  .reference-tag { padding: 5px 9px; font-size: 10px; }
  .instrument-panel { grid-template-columns: repeat(3, minmax(0, 1fr)); grid-template-rows: auto auto auto; gap: 18px 9px; margin: 20px auto 24px; }
  .conclusion-orbit { grid-column: 1 / -1; grid-row: 1; max-width: 370px; }
  .conclusion-core { width: 69%; padding: 0; h3 { margin: 12px 0; font-size: 28px; } p { font-size: 14px; line-height: 1.7; margin: 12px 0; } .core-label { font-size: 11px; } .core-caption { font-size: 9px; } }
  .metric-node { width: 100%; max-width: 112px; &::after { display: none; }
    &.node-1 { grid-column: 1; grid-row: 2; } &.node-2 { grid-column: 2; grid-row: 2; } &.node-3 { grid-column: 3; grid-row: 2; }
    &.node-4 { grid-column: 1; grid-row: 3; } &.node-5 { grid-column: 2; grid-row: 3; } &.node-6 { grid-column: 3; grid-row: 3; }
  }
  .metric-dial { .metric-label { font-size: 12px; } strong { font-size: 25px; } .metric-unit { font-size: 9px; } }
  .metric-caption { font-size: 11px; }
  .overview-bottom { grid-template-columns: 1fr; gap: 22px; padding-top: 20px; }
  .action-section { padding: 20px 0 0; border-left: 0; border-top: 1px solid #6080954d; }
  .insight-section h3 { font-size: 18px; margin-bottom: 14px; }
  .overview-footer { font-size: 10px; gap: 6px; }
}

@media (max-width: 360px) {
  .report-overview { padding-inline: 12px; }
  .conclusion-core h3 { font-size: 24px; }
  .conclusion-core p { font-size: 12px; }
  .metric-dial strong { font-size: 23px; }
}

@media print {
  .report-overview { break-inside: avoid; box-shadow: none; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
}
</style>

<style scoped lang="scss">
/* Light technology theme shared by Website and H5. */
.report-overview {
  --hud-cyan: #0aa6c2;
  border-color: #b6dfe8;
  border-radius: 22px;
  color: #17354b;
  background:
    radial-gradient(ellipse at 96% 0, rgba(120, 104, 216, .11), transparent 42%),
    radial-gradient(ellipse at 4% 72%, rgba(10, 166, 194, .10), transparent 42%),
    linear-gradient(135deg, #fff 0%, #effafd 58%, #f8f6ff 100%);
  box-shadow: 0 16px 40px rgba(34, 100, 122, .11), inset 0 0 55px rgba(22, 138, 160, .025);

  &::before {
    opacity: .58;
    background-image: linear-gradient(rgba(38, 145, 170, .07) 1px, transparent 1px), linear-gradient(90deg, rgba(38, 145, 170, .07) 1px, transparent 1px);
  }

}

.overview-header {
  .eyebrow { color: #087f99; font-weight: 700; }
  h2 { color: #17354b; }
  p { color: #607c8c; }
}

.reference-tag {
  border-color: rgba(10, 166, 194, .28);
  color: #087f99;
  background: rgba(255, 255, 255, .72);
  i { background: #2ca881; box-shadow: 0 0 8px rgba(44, 168, 129, .40); }
}

.quality-note { border-left-color: #e39a2d; color: #9d6409; background: rgba(227, 154, 45, .09); }

.conclusion-orbit {
  background: radial-gradient(circle, #fff 38%, #f3fbfd 58%, rgba(10, 166, 194, .08) 61%, transparent 69%);
  filter: drop-shadow(0 12px 22px rgba(41, 103, 124, .12));

  &::before { border-color: rgba(60, 151, 177, .28); box-shadow: 0 0 20px rgba(53, 154, 245, .08), inset 0 0 24px rgba(53, 154, 245, .06); }
  &::after { border-color: rgba(101, 218, 239, .34); border-right-color: rgba(227, 154, 45, .48); border-bottom-color: rgba(120, 104, 216, .42); }
}

.orbit-track { border-top-color: #13abc6; border-right-color: #e39a2d; border-bottom-color: #7868d8; border-left-color: #1688c8; box-shadow: 0 0 14px rgba(31, 164, 194, .18); }
.orbit-ticks { background: repeating-conic-gradient(from 0deg, rgba(32, 139, 168, .55) 0deg 1deg, transparent 1deg 6deg); }

.conclusion-core {
  .core-label { color: #648594; }
  h3 { color: #17354b; text-shadow: none; }
  p { color: #456678; }
  .core-divider { background: linear-gradient(90deg, #0aa6c2, #7868d8); }
  .core-caption { color: #78909d; }
}

.metric-node::after { opacity: .22; }
.metric-dial {
  background: radial-gradient(circle, #fff 20%, rgba(239, 249, 252, .92) 66%, transparent 68%);
  filter: drop-shadow(0 8px 13px rgba(37, 95, 115, .10));
  .dial-track { stroke: rgba(107, 156, 174, .22); }
  .dial-outline { opacity: .52; }
  .metric-label { margin-top: -2px; color: #36596c; font-size: 12px; font-weight: 650; }
  strong { color: #17354b; font-size: 26px; }
  .metric-unit { color: #6e8997; }
  :deep(.health-glyph) { position: relative; z-index: 2; margin-bottom: -2px; }
}
.metric-caption { color: #597687; }

.overview-bottom { border-top-color: rgba(62, 137, 159, .22); }
.insight-section {
  h3 { color: #17354b; }
  h3 > :deep(.health-glyph) { margin-right: 2px; }
}
.action-section { border-left-color: rgba(82, 139, 156, .22); }
.observation-list li, .action-list li { color: #456678; }
.observation-number, .action-number {
  display: grid;
  width: 27px;
  height: 27px;
  flex: 0 0 27px;
  place-items: center;
  border: 1px solid rgba(10, 166, 194, .25);
  border-radius: 50%;
  background: rgba(10, 166, 194, .08);
  color: #087f99;
  font-size: 10px;
  font-weight: 750;
  line-height: 1;
}
.action-number { border-color: rgba(120, 104, 216, .25); background: rgba(120, 104, 216, .08); color: #6657c2; }
.expandable-copy { p { color: #617e8e; } }
.read-more { color: #0789a3; }
.empty-copy { color: #6f8997; }
.overview-footer { border-top-color: rgba(62, 137, 159, .20); color: #6f8997; }
.footer-mark { color: #0aa6c2; }

@media (max-width: 600px) {
  .report-overview { border-radius: 18px; }
  .action-section { border-top-color: rgba(82, 139, 156, .22); }
  .metric-dial strong { font-size: 22px; }
}
</style>

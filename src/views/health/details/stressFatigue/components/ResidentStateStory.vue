<template>
  <div v-if="capabilities.length || actions.length" class="resident-story">
    <section v-if="capabilities.length" class="story-panel capability-panel">
      <header class="story-header">
        <div>
          <span>STATE CAPABILITY · 状态能力</span>
          <h2>您本次表现出的状态能力</h2>
          <p>优先呈现容易理解的状态指标，详细算法数据可在后文查看。</p>
        </div>
        <HealthGlyph kind="shield" color="#0aa6c2" :size="52" />
      </header>
      <div class="capability-grid">
        <article v-for="(item, index) in capabilities" :key="`${item.label}-${index}`" class="capability-item" :style="{ '--accent': item.color, '--score': `${item.value * 3.6}deg` }">
          <div class="capability-ring">
            <div class="capability-core">
              <HealthGlyph :kind="item.icon" :color="item.color" :size="38" />
              <strong>{{ item.value.toFixed(1) }}</strong>
            </div>
          </div>
          <h3>{{ item.label }}</h3>
          <span>{{ item.level }}</span>
        </article>
      </div>
    </section>

    <section v-if="actions.length" class="story-panel action-panel">
      <header class="story-header">
        <div>
          <span>NEXT STEPS · 行动计划</span>
          <h2>接下来，优先做好这{{ actionCountLabel }}件事</h2>
          <p>{{ report.appReport?.guidance?.summary || '从容易坚持的小事开始，让调整方向更明确。' }}</p>
        </div>
        <HealthGlyph kind="compass" color="#7868d8" :size="52" />
      </header>
      <div class="action-grid" :class="`action-grid--${actions.length}`">
        <article v-for="(item, index) in actions" :key="`${item.title}-${index}`" class="action-item" :class="{ featured: index === 1 }">
          <div class="action-topline">
            <span class="action-index">{{ String(index + 1).padStart(2, '0') }}</span>
            <HealthGlyph :kind="item.icon" :color="index === 1 ? '#7868d8' : '#0aa6c2'" :size="42" :glow="index === 1" />
          </div>
          <h3>{{ item.title }}</h3>
          <p>{{ item.detail }}</p>
        </article>
      </div>
      <div v-if="report.appReport?.guidance?.followUp" class="follow-up">
        <HealthGlyph kind="clock" color="#0aa6c2" :size="34" />
        <strong>阶段目标</strong>
        <span>{{ report.appReport.guidance.followUp }}</span>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import HealthGlyph from './HealthGlyph.vue'

const props = defineProps({ report: { type: Object, required: true } })
const colors = ['#0aa6c2', '#7868d8', '#2ca881', '#e39a2d', '#1688c8', '#b36bc9']

const iconFor = (label, index) => {
  const value = String(label || '').toLowerCase()
  if (/眼|眨|eye|blink/.test(value)) return 'eye'
  if (/疲劳|睡眠|休息|屏幕|fatigue|sleep/.test(value)) return 'moon'
  if (/心率|运动|脉|heart|pulse/.test(value)) return 'heart'
  if (/呼吸|放松|breath/.test(value)) return 'breath'
  if (/饮食|营养|咖啡|茶|diet/.test(value)) return 'leaf'
  if (/记录|复测|阶段|目标|计划/.test(value)) return 'clock'
  if (/警觉|专注|注意|focus|alert/.test(value)) return 'focus'
  if (/姿态|体态|posture/.test(value)) return 'posture'
  if (/稳定|安全|stable/.test(value)) return 'shield'
  if (/情绪|表情|活力|emotion/.test(value)) return 'spark'
  return ['shield', 'focus', 'heart', 'balance', 'sun', 'orbit'][index % 6]
}

const levelText = level => ({
  HIGH: '表现较高', MODERATE: '表现中等', MEDIUM: '表现中等', LOW: '表现较低'
}[String(level || '').toUpperCase()] || '状态参考')

const capabilities = computed(() => (props.report.appReport?.capability?.rows || [])
  .map((item, index) => ({
    label: item?.label,
    value: Number(item?.value),
    level: levelText(item?.level),
    icon: iconFor(item?.label, index),
    color: colors[index % colors.length]
  }))
  .filter(item => item.label && Number.isFinite(item.value))
  .slice(0, 6)
  .map(item => ({ ...item, value: Math.max(0, Math.min(100, item.value)) })))

const actionCountLabel = computed(() => ['零', '一', '二', '三'][actions.value.length])
const cleanText = value => typeof value === 'string' ? value.trim() : ''
const adviceTitle = (detail, index) => {
  const firstClause = detail.replace(/^[【\[][^】\]]+[】\]]\s*/, '').split(/[，。；;：:\n]/)[0].trim()
  return firstClause ? `${firstClause.slice(0, 16)}${firstClause.length > 16 ? '…' : ''}` : `调整建议 ${index + 1}`
}

const actions = computed(() => {
  const guidance = props.report.appReport?.guidance?.actions || []
  const fallback = props.report.assessment?.lifestyleAdvice || []
  const candidates = [
    ...guidance.map(item => ({ title: cleanText(item?.label), detail: cleanText(item?.value) || cleanText(item?.note) })),
    ...fallback.map((detail, index) => ({ title: adviceTitle(cleanText(detail), index), detail: cleanText(detail) }))
  ]
  const seen = new Set()
  const values = []
  for (const candidate of candidates) {
    const detail = candidate.detail || candidate.title
    if (!detail) continue
    const key = detail.replace(/[\s，。；;：:！？!?]/g, '').toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    values.push({ title: candidate.title || adviceTitle(detail, values.length), detail })
    if (values.length === 3) break
  }
  return values.map((item, index) => ({ ...item, icon: iconFor(`${item.title} ${item.detail}`, index) }))
})
</script>

<style scoped lang="scss">
.resident-story { display: grid; gap: 20px; }
.story-panel {
  position: relative;
  overflow: hidden;
  padding: 28px 30px 30px;
  border: 1px solid #b9e0e9;
  border-radius: 20px;
  background: radial-gradient(circle at 95% 0, rgba(120, 104, 216, .10), transparent 34%), linear-gradient(135deg, #fff, #effafd 60%, #f8f6ff);
  box-shadow: 0 14px 34px rgba(34, 100, 122, .10);
}
.story-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 20px; padding-bottom: 20px; border-bottom: 1px solid rgba(52, 138, 162, .20); }
.story-header span { color: #0a92ae; font-size: 10px; font-weight: 700; letter-spacing: 1.8px; }
.story-header h2 { margin: 7px 0 5px; color: #17354b; font-size: 23px; }
.story-header p { margin: 0; color: #688291; font-size: 13px; line-height: 1.7; }

.capability-grid { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 16px; padding-top: 25px; }
.capability-item { min-width: 0; text-align: center; }
.capability-ring { width: min(126px, 100%); margin: auto; aspect-ratio: 1; display: grid; place-items: center; border-radius: 50%; background-color: #dcecf1; background: conic-gradient(var(--accent) 0 var(--score), #dcecf1 var(--score) 360deg); box-shadow: 0 8px 20px rgba(41, 100, 121, .12); }
.capability-core { width: calc(100% - 14px); aspect-ratio: 1; display: grid; place-content: center; justify-items: center; border: 1px solid rgba(117, 173, 189, .28); border-radius: 50%; background: linear-gradient(145deg, #fff, #f4fafc); }
.capability-core strong { color: #17354b; font-size: 21px; font-variant-numeric: tabular-nums; }
.capability-item h3 { margin: 10px 0 3px; overflow: hidden; color: #36596c; font-size: 12px; text-overflow: ellipsis; white-space: nowrap; }
.capability-item > span { color: var(--accent); font-size: 10px; }

.action-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; padding-top: 24px; }
.action-grid--1 { grid-template-columns: minmax(0, 1fr); }
.action-grid--2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.action-item { min-width: 0; padding: 18px; border: 1px solid #cce6ec; border-radius: 14px; background: rgba(255, 255, 255, .84); box-shadow: 0 8px 18px rgba(40, 96, 116, .08); }
.action-item.featured { border-color: rgba(120, 104, 216, .48); background: linear-gradient(145deg, #fff, #f7f5ff); }
.action-topline { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.action-index { display: grid; width: 34px; height: 34px; place-items: center; border-radius: 50%; background: linear-gradient(145deg, #0aa6c2, #47c7d8); color: #fff; font-size: 11px; font-weight: 800; letter-spacing: .5px; box-shadow: 0 6px 14px rgba(10, 166, 194, .25); }
.featured .action-index { background: linear-gradient(145deg, #7868d8, #a38ee8); box-shadow: 0 6px 14px rgba(120, 104, 216, .25); }
.action-item h3 { margin: 13px 0 7px; color: #17354b; font-size: 16px; }
.action-item p { margin: 0; color: #557182; font-size: 13px; line-height: 1.75; }
.follow-up { display: grid; grid-template-columns: auto auto minmax(0, 1fr); align-items: center; gap: 10px; margin-top: 16px; padding: 10px 14px; border: 1px solid rgba(10, 166, 194, .20); border-radius: 18px; background: rgba(10, 166, 194, .06); color: #557182; font-size: 12px; }
.follow-up strong { color: #087f99; }

@media (max-width: 1100px) { .capability-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 700px) {
  .story-panel { padding: 22px 14px 24px; border-radius: 17px; }
  .story-header { gap: 8px; h2 { font-size: 21px; } p { font-size: 12px; } }
  .capability-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px 8px; }
  .capability-ring { width: min(100px, 100%); }
  .action-grid { grid-template-columns: 1fr; gap: 12px; }
  .action-item { padding: 15px; }
  .follow-up { grid-template-columns: auto minmax(0, 1fr); }
  .follow-up strong { display: none; }
}

@media print { .story-panel { break-inside: avoid; box-shadow: none; print-color-adjust: exact; -webkit-print-color-adjust: exact; } }
</style>

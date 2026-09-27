import test from 'node:test'
import assert from 'node:assert/strict'
import { createSSRApp, h } from 'vue'
import { renderToString } from '@vue/server-renderer'
import { createServer } from 'vite'
import { readFileSync } from 'node:fs'

test('website and H5 overview expose every resident-readable recommendation after the first three', async () => {
  const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' })
  try {
    const { default: ReportOverview } = await vite.ssrLoadModule('/src/views/health/details/stressFatigue/components/ReportOverview.vue')
    const report = {
      assessment: {
        statusCode: 'INSUFFICIENT_EVIDENCE',
        summary: '本次建议复测。',
        lifestyleAdvice: [
          '【生活调整】建议定时休息。',
          '【运动放松】建议每天散步。',
          '【饮食调理】建议按时用餐。',
          '【短期目标】连续七天记录睡眠。',
          '【长期目标】每周回顾变化。'
        ]
      },
      appReport: { guidance: { actions: [] } },
      basis: [],
      features: []
    }
    const html = await renderToString(createSSRApp({ render: () => h(ReportOverview, { report }) }))
    assert.match(html, /建议您优先这样做/)
    assert.match(html, /查看其余 2 条建议/)
    assert.match(html, /连续七天记录睡眠/)
    assert.match(html, /每周回顾变化/)
    assert.match(html, /href="#full-ai-assessment"/)

    report.assessment.lifestyleAdvice = report.assessment.lifestyleAdvice.slice(0, 3)
    const threeHtml = await renderToString(createSSRApp({ render: () => h(ReportOverview, { report }) }))
    assert.doesNotMatch(threeHtml, /查看其余/)
    assert.doesNotMatch(threeHtml, /本次暂无个性化建议/)
  } finally {
    await vite.close()
  }
})

test('website and H5 both keep the complete assessment below the shared overview', () => {
  const website = readFileSync(new URL('../src/views/health/details/stressFatigue/index.vue', import.meta.url), 'utf8')
  const h5 = readFileSync(new URL('../src/views/health/h5/detail/stress_fatigue_detail.vue', import.meta.url), 'utf8')
  const assessment = readFileSync(new URL('../src/views/health/details/stressFatigue/components/AssessmentSummary.vue', import.meta.url), 'utf8')
  for (const source of [website, h5]) {
    assert.match(source, /<ReportOverview :report="reportData"\s*\/>/)
    assert.match(source, /<AssessmentSummary :assessment="reportData\.assessment"\s*\/>/)
  }
  assert.match(assessment, /id="full-ai-assessment"/)
})

test('H5 overview keeps all AI advice even when a sentence contains a technical reference', async () => {
  const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' })
  try {
    const { default: ReportOverview } = await vite.ssrLoadModule('/src/views/health/details/stressFatigue/components/ReportOverview.vue')
    const { default: AssessmentSummary } = await vite.ssrLoadModule('/src/views/health/details/stressFatigue/components/AssessmentSummary.vue')
    const { mapStressFatigueReport } = await vite.ssrLoadModule('/src/views/health/details/stressFatigue/reportMapper.js')
    const advice = [
      '【生活方式调整】每天安排休息。',
      '【运动与身心放松】结合心率77 bpm，建议适当散步。',
      '【饮食调理建议】按时进餐。',
      '【中医调理建议】睡前泡脚。',
      '【短期目标】记录7天。',
      '【阶段目标】HRV 可作为趋势参考，继续观察。',
      '【视频行为】本次 rPPG 信号仅作参考，建议复测。'
    ]
    const { reportData } = mapStressFatigueReport({ reportJson: JSON.stringify({
      assessment: { comprehensive: { summary: '请结合自身感受理解本次结果。', lifestyleAdvice: advice } }
    }) })
    assert.deepEqual(reportData.assessment.lifestyleAdvice, advice)
    const overviewHtml = await renderToString(createSSRApp({ render: () => h(ReportOverview, { report: reportData }) }))
    const detailApp = createSSRApp({ render: () => h(AssessmentSummary, { assessment: reportData.assessment }) })
    detailApp.component('el-empty', { render: () => null })
    const detailHtml = await renderToString(detailApp)
    for (const item of advice) {
      assert.ok(detailHtml.includes(item), `detail missing: ${item}`)
      assert.ok(overviewHtml.includes(item), `H5 overview missing: ${item}`)
    }
    assert.match(overviewHtml, /查看其余 4 条建议/)
  } finally {
    await vite.close()
  }
})

test('shared overview switches the expand label and hides the remaining-advice trigger after opening', () => {
  const overview = readFileSync(new URL('../src/views/health/details/stressFatigue/components/ReportOverview.vue', import.meta.url), 'utf8')
  assert.match(overview, /class="read-more read-more-expand">展开<\/span>/)
  assert.match(overview, /class="read-more read-more-collapse">折叠<\/span>/)
  assert.match(overview, /\.expandable-copy\[open\] \.read-more-expand\s*\{\s*display:\s*none;/)
  assert.match(overview, /\.expandable-copy\[open\] \.read-more-collapse\s*\{\s*display:\s*inline-block;/)
  assert.match(overview, /\.more-actions\[open\] > summary\s*\{\s*display:\s*none;/)
})

import test from 'node:test'
import assert from 'node:assert/strict'
import { createSSRApp, h } from 'vue'
import { renderToString } from '@vue/server-renderer'
import { createServer } from 'vite'

test('website and H5 overview omit unavailable metrics but keep valid zero scores', async () => {
  const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' })
  try {
    const { default: ReportOverview } = await vite.ssrLoadModule('/src/views/health/details/stressFatigue/components/ReportOverview.vue')
    const report = {
      heartRate: 79,
      pressure: { value: 0, level: 'LOW' },
      fatigue: { value: 45, level: 'MODERATE' },
      features: [
        { label: '表情紧张表现', value: null },
        { label: '帧间姿态一致性', value: null },
        { label: '外观警觉表现', value: null }
      ],
      assessment: { statusCode: 'INSUFFICIENT_EVIDENCE' },
      appReport: {},
      basis: []
    }
    const html = await renderToString(createSSRApp({ render: () => h(ReportOverview, { report }) }))
    assert.equal((html.match(/\bmetric-node\b/g) || []).length, 3)
    assert.match(html, /<strong[^>]*>0\.0<\/strong>/)
    assert.doesNotMatch(html, /is-unavailable/)
    assert.doesNotMatch(html, /本次未获得/)
  } finally {
    await vite.close()
  }
})

test('website and H5 overview use deterministic profile metrics when model visual fields are unavailable', async () => {
  const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' })
  try {
    const { mapStressFatigueReport } = await vite.ssrLoadModule('/src/views/health/details/stressFatigue/reportMapper.js')
    const { default: ReportOverview } = await vite.ssrLoadModule('/src/views/health/details/stressFatigue/components/ReportOverview.vue')
    const { reportData } = mapStressFatigueReport({ reportJson: JSON.stringify({
      assessment: { visual: { expressionTension: { status: 'NOT_ASSESSED' } } },
      profiles: {
        capability: { dimensions: [
          { key: 'alertness', label: '外观警觉表现', value: 72, source: 'MEDIAPIPE_VIDEO_DERIVED' },
          { key: 'motionStability', label: '帧间姿态一致性', value: 84, source: 'MEDIAPIPE_VIDEO_DERIVED' }
        ] },
        burden: { dimensions: [
          { key: 'eyeFatigue', label: '眼部疲劳表现', value: 36, source: 'MEDIAPIPE_VIDEO_DERIVED' }
        ] }
      }
    }) })
    assert.equal(reportData.features.find(item => item.label === '外观警觉表现').value, 72)
    assert.equal(reportData.features.find(item => item.label === '帧间姿态一致性').value, 84)
    assert.equal(reportData.features.find(item => item.label === '眼部疲劳表现').value, 36)
    assert.equal(reportData.features.find(item => item.label === '表情紧张表现').value, null)
    const html = await renderToString(createSSRApp({ render: () => h(ReportOverview, { report: reportData }) }))
    assert.match(html, />72\.0<\/strong>/)
    assert.match(html, />84\.0<\/strong>/)
    assert.doesNotMatch(html, /表情紧张/)
  } finally {
    await vite.close()
  }
})

test('website and H5 omit self-report when questionnaire was skipped', async () => {
  const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' })
  try {
    const { mapStressFatigueReport } = await vite.ssrLoadModule('/src/views/health/details/stressFatigue/reportMapper.js')
    const { default: SelfReportSummary } = await vite.ssrLoadModule('/src/views/health/details/stressFatigue/components/SelfReportSummary.vue')
    const { default: ReportOverview } = await vite.ssrLoadModule('/src/views/health/details/stressFatigue/components/ReportOverview.vue')
    const { default: AssessmentSummary } = await vite.ssrLoadModule('/src/views/health/details/stressFatigue/components/AssessmentSummary.vue')
    const { reportData } = mapStressFatigueReport({
      questionnaireJson: '{"status":"SKIPPED"}',
      questionnaireStateLabel: '旧问卷结果',
      questionnaireTotalScore: 12,
      questionnaireMaxScore: 36,
      reportJson: JSON.stringify({ assessment: { comprehensive: { dailyManifestations: '旧问卷的主观表现' } } })
    })
    assert.equal(reportData.selfReport.statusLabel, '')
    assert.equal(reportData.selfReport.totalScore, null)
    const html = await renderToString(createSSRApp({ render: () => h(SelfReportSummary, { selfReport: reportData.selfReport }) }))
    assert.doesNotMatch(html, /问卷自评|旧问卷结果/)
    const overviewHtml = await renderToString(createSSRApp({ render: () => h(ReportOverview, { report: reportData }) }))
    assert.doesNotMatch(overviewHtml, /问卷|自评/)
    const assessmentHtml = await renderToString(createSSRApp({ render: () => h(AssessmentSummary, { assessment: reportData.assessment }) }))
    assert.doesNotMatch(assessmentHtml, /近期主观表现|旧问卷的主观表现/)
    const { reportData: completed } = mapStressFatigueReport({ questionnaireJson: JSON.stringify({
      status: 'COMPLETED', stateLabel: '近期自评结果', totalScore: 12, maxScore: 36
    }) })
    const completedHtml = await renderToString(createSSRApp({ render: () => h(SelfReportSummary, { selfReport: completed.selfReport }) }))
    assert.match(completedHtml, /近期自评结果/)
  } finally {
    await vite.close()
  }
})

test('website and H5 omit zero suspected-yawn indicator but show positive counts', async () => {
  const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' })
  try {
    const { mapStressFatigueReport } = await vite.ssrLoadModule('/src/views/health/details/stressFatigue/reportMapper.js')
    const { default: PhysiologyGrid } = await vite.ssrLoadModule('/src/views/health/details/stressFatigue/components/PhysiologyGrid.vue')
    const zero = mapStressFatigueReport({ suspectedYawnCount: 0 }).reportData
    const zeroHtml = await renderToString(createSSRApp({ render: () => h(PhysiologyGrid, { physiology: zero.physiology, behavior: zero.behavior }) }))
    assert.doesNotMatch(zeroHtml, /疑似哈欠事件/)
    const positive = mapStressFatigueReport({ suspectedYawnCount: 1 }).reportData
    const positiveHtml = await renderToString(createSSRApp({ render: () => h(PhysiologyGrid, { physiology: positive.physiology, behavior: positive.behavior }) }))
    assert.match(positiveHtml, /疑似哈欠事件/)
    assert.match(positiveHtml, /1 次/)
  } finally {
    await vite.close()
  }
})

import test from 'node:test'
import assert from 'node:assert/strict'
import { buildPsychHistoryData, buildPsychReportData, extractPsychAiInsight, loadPsychHistoryInsight, selectLatestPsychSummary } from '../src/views/health/report2/psychSummary.js'

const record = (fields = {}) => ({
  archiveId: 7,
  recordStatus: 'VALID',
  measuredAt: '2026-09-25 12:00:00',
  heartRateBpm: 77.4,
  physiologyStatus: 'VALID',
  heartRateQuality: 'HIGH',
  heartRateConfidence: 0.8,
  stressScore: 38,
  stressLevel: 'MODERATE',
  fatigueScore: 18,
  fatigueLevel: 'LOW',
  ...fields
})

test('uses observed physiology and levels, never questionnaire results', () => {
  const summary = selectLatestPsychSummary([
    record({ questionnaireStateLabel: '重度', questionnaireTotalScore: 99 })
  ], 7)
  assert.deepEqual(summary, {
    measuredAt: '2026-09-25 12:00:00',
    heartRate: 77,
    stress: '中等',
    fatigue: '低'
  })
})

test('selects latest usable measurement of the requested archive only', () => {
  const summary = selectLatestPsychSummary([
    record({ archiveId: 8, measuredAt: '2026-09-26 12:00:00' }),
    record({ measuredAt: '2026-09-26 11:00:00', recordStatus: 'FAILED' }),
    record({ measuredAt: '2026-09-26 10:00:00', recordStatus: 'LOW_CONFIDENCE' }),
    record({ measuredAt: '2026-09-24 12:00:00', heartRateBpm: 88 })
  ], '7')
  assert.equal(summary.measuredAt, '2026-09-26 10:00:00')
  assert.equal(summary.heartRate, 77)
})

test('does not print invalid metrics or invent missing values', () => {
  const summary = selectLatestPsychSummary([
    record({ heartRateBpm: 350, stressLevel: 'UNKNOWN', fatigueScore: null, fatigueLevel: 'HIGH' })
  ], 7)
  assert.equal(summary, null)

  const partial = selectLatestPsychSummary([
    record({ heartRateQuality: 'LOW', stressScore: 61, stressLevel: 'HIGH', fatigueScore: null })
  ], 7)
  assert.deepEqual(partial, {
    measuredAt: '2026-09-25 12:00:00',
    heartRate: null,
    stress: '高',
    fatigue: null
  })
})

test('trend keeps only the recent measurements of the current archive in time order', () => {
  const records = Array.from({ length: 8 }, (_, index) => record({
    recordId: index + 1,
    checkupId: 101 + index,
    measuredAt: `2026-09-${String(index + 1).padStart(2, '0')} 12:00:00`,
    heartRateBpm: 70 + index
  }))
  records.push(record({ archiveId: 8, measuredAt: '2026-09-26 12:00:00' }))
  const report = buildPsychReportData(records, 7)
  assert.equal(report.checkupId, 108)
  assert.equal(report.summary.heartRate, 77)
  assert.deepEqual(report.trend.map(item => item.heartRate), [72, 73, 74, 75, 76, 77])
})

test('website history keeps normalized latest values and recent points in time order', () => {
  const records = Array.from({ length: 14 }, (_, index) => record({
    recordId: index + 1,
    checkupId: 201 + index,
    userId: 9,
    measuredAt: `2026-09-${String(index + 1).padStart(2, '0')} 12:00:00`,
    heartRateBpm: 60 + index,
    stressScore: 20 + index,
    fatigueScore: 30 + index
  }))
  const history = buildPsychHistoryData(records, 7)
  assert.equal(history.latest.checkupId, 214)
  assert.equal(history.latest.checkType, 'STRESS_FATIGUE')
  assert.equal(history.latest.heartRate, 73)
  assert.equal(history.latest.stress, '中等')
  assert.equal(history.latest.fatigue, '低')
  assert.equal(history.points.length, 12)
  assert.deepEqual(history.points.map(item => item.heartRate), [62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73])
  assert.equal(history.points.at(-1).stressScore, 33)
  assert.equal(history.points.at(-1).fatigueScore, 43)
})

test('website history omits invalid metrics instead of inventing trend values', () => {
  const history = buildPsychHistoryData([
    record({ heartRateQuality: 'LOW', stressScore: 45, stressLevel: 'MODERATE', fatigueScore: null }),
    record({ archiveId: 8, heartRateBpm: 90 })
  ], 7)
  assert.equal(history.latest.heartRate, null)
  assert.equal(history.latest.stress, '中等')
  assert.equal(history.latest.fatigue, null)
  assert.equal(history.points[0].heartRate, null)
  assert.equal(history.points[0].stressScore, 45)
  assert.equal(history.points[0].fatigueScore, null)
})

test('website history loads the latest AI interpretation instead of showing metrics alone', async () => {
  const result = await loadPsychHistoryInsight({
    records: [record({
      checkupId: 321,
      comprehensiveAssessment: '本次状态整体平稳。',
      lifestyleAdviceJson: JSON.stringify(['保持规律作息。', '每天安排短暂放松。'])
    })],
    archiveId: 7
  })
  assert.match(result.aiSuggestion, /本次状态整体平稳/)
  assert.match(result.aiSuggestion, /保持规律作息/)
  assert.match(result.aiSuggestion, /每天安排短暂放松/)
})

test('website history reuses AI content already carried by the latest list record', async () => {
  let reportRequestCount = 0
  const records = [record({
    checkupId: 321,
    comprehensiveAssessment: '本次状态整体平稳。',
    lifestyleAdviceJson: JSON.stringify(['建议今晚按时休息。'])
  })]

  const result = await loadPsychHistoryInsight({
    records,
    archiveId: 7,
    getReport: async () => {
      reportRequestCount += 1
      return null
    }
  })

  assert.equal(reportRequestCount, 0)
  assert.match(result.aiSuggestion, /本次状态整体平稳/)
  assert.match(result.aiSuggestion, /今晚按时休息/)
})

test('AI excerpt is archive-bound, concise and does not expose algorithm terminology', () => {
  const response = {
    record: { archiveId: 7, conclusion: '回退结论', suggestion: '规律作息。' },
    analysisResult: {
      assessment: {
        comprehensive: {
          statusCode: 'STABLE',
          summary: '本次可见状态较平稳。',
          lifestyleAdvice: ['保持规律作息。', 'POS 算法置信度偏低。', '每天安排短暂户外活动。']
        }
      }
    }
  }
  assert.deepEqual(extractPsychAiInsight(response, 7), {
    summary: '本次可见状态较平稳。',
    advice: ['保持规律作息。', '每天安排短暂户外活动。']
  })
  assert.equal(extractPsychAiInsight(response, 8), null)
})

test('skipped questionnaire never prints stale subjective context in PDF report', () => {
  const insight = extractPsychAiInsight({
    record: {
      archiveId: 7,
      questionnaireJson: '{"status":"SKIPPED"}',
      reportJson: JSON.stringify({
        questionnaire: { status: 'SKIPPED' },
        assessment: { comprehensive: {
          summary: '本次状态仅供参考。',
          dailyManifestations: '旧问卷主观内容'
        } }
      })
    }
  }, 7)
  assert.equal(insight.context, undefined)
})

test('insufficient observation is shown honestly instead of disappearing', () => {
  const insight = extractPsychAiInsight({
    record: { archiveId: 7, suggestion: '建议维持规律休息。' },
    analysisResult: { assessment: { comprehensive: {
      statusCode: 'INSUFFICIENT_EVIDENCE',
      summary: '暂无法形成可靠结论。'
    } } }
  }, 7)
  assert.equal(insight.summary, '暂无法形成可靠结论。')
  assert.equal(insight.status, '需复测')
  assert.deepEqual(insight.advice, ['建议维持规律休息。'])
})

test('insufficient status never falls back to an old confident conclusion', () => {
  const insight = extractPsychAiInsight({
    record: { archiveId: 7, conclusion: '状态正常。' },
    analysisResult: { assessment: { comprehensive: { statusCode: 'INSUFFICIENT_EVIDENCE' } } }
  }, 7)
  assert.equal(insight.summary, '本次证据不足，暂无法形成可靠的状态观察，建议复测。')
  assert.equal(insight.status, '需复测')
})

test('AI advice retains meaningful times and numbers', () => {
  const insight = extractPsychAiInsight({
    record: { archiveId: 7 },
    analysisResult: { assessment: { comprehensive: {
      statusCode: 'STABLE',
      lifestyleAdvice: ['19:30 后减少屏幕使用。']
    } } }
  }, 7)
  assert.deepEqual(insight.advice, ['19:30 后减少屏幕使用。'])
})

test('report reads the same complete AI snapshot as the detail page, without mid-sentence clipping', () => {
  const insight = extractPsychAiInsight({
    record: {
      archiveId: 7,
      reportJson: JSON.stringify({
        comprehensiveAssessment: {
          statusCode: 'INSUFFICIENT_EVIDENCE',
          summary: '本次影像或脉搏信号不足，暂无法形成可靠的状态观察，建议复测。',
          dailyManifestations: '您近期常报告生活压力与身体紧绷不适，建议留意触发场景。',
          lifestyleAdvice: [
            '【生活方式调整】依据近期表现，建议每日设置两个无屏幕休整段（上午10:30、下午3:30），每次10分钟：关闭设备，闭眼深呼吸或望远处绿植；连续7天记录变化。',
            '【运动与身心放松】推荐每日傍晚进行10分钟腹式呼吸和肩颈舒缓操。',
            '【饮食调理建议】建议晚餐避免高脂高糖，19:00前完成进食。',
            '【短期目标】连续7天记录睡眠和精神评分。'
          ]
        }
      })
    },
    analysisResult: { assessment: { comprehensive: { statusCode: 'INSUFFICIENT_EVIDENCE' } } }
  }, 7)

  assert.equal(insight.summary, '本次影像或脉搏信号不足，暂无法形成可靠的状态观察，建议复测。')
  assert.equal(insight.context, '您近期常报告生活压力与身体紧绷不适，建议留意触发场景。')
  assert.equal(insight.advice.length, 4)
  assert.match(insight.advice[0], /上午10:30、下午3:30/)
  assert.ok(insight.advice[0].endsWith('。'))
  assert.ok(insight.advice.every(item => !item.endsWith('…')))
})

test('technical rationale is removed while its concrete advice remains', () => {
  const insight = extractPsychAiInsight({
    record: { archiveId: 7 },
    analysisResult: { assessment: { comprehensive: {
      lifestyleAdvice: ['【运动与身心放松】结合 HRV 与 RMSSD 分析，推荐每天进行10分钟舒缓呼吸。']
    } } }
  }, 7)
  assert.deepEqual(insight.advice, ['【运动与身心放松】推荐每天进行10分钟舒缓呼吸。'])
})

test('advice labels containing 建议 do not leak a duplicate label suffix into the body', () => {
  const insight = extractPsychAiInsight({
    record: { archiveId: 7 },
    analysisResult: { assessment: { comprehensive: {
      lifestyleAdvice: [
        '【饮食调理建议】依据近期表现，建议晚餐避免高脂高糖，19:00前完成进食。',
        '【中医调理建议】可每日睡前用温水泡脚15分钟。'
      ]
    } } }
  }, 7)
  assert.deepEqual(insight.advice, [
    '【饮食调理建议】建议晚餐避免高脂高糖，19:00前完成进食。',
    '【中医调理建议】可每日睡前用温水泡脚15分钟。'
  ])
})

test('uses stored advice when the live response omits the full advice list', () => {
  const insight = extractPsychAiInsight({
    record: { archiveId: 7, lifestyleAdviceJson: '["固定时间休息。","连续一周记录睡眠。"]' },
    analysisResult: { assessment: { comprehensive: { summary: '本次状态平稳。' } } }
  }, 7)
  assert.deepEqual(insight.advice, ['固定时间休息。', '连续一周记录睡眠。'])
})

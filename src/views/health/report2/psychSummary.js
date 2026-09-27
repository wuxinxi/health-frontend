const LEVELS = { LOW: '低', MODERATE: '中等', MEDIUM: '中等', HIGH: '高' }
const FINISHED = new Set(['VALID', 'COMPLETED', 'LOW_CONFIDENCE'])

const numeric = value => {
  if (value === null || value === undefined || value === '') return null
  const number = Number(value)
  return Number.isFinite(number) ? number : null
}

const level = (score, value) => {
  const number = numeric(score)
  const label = LEVELS[String(value || '').trim().toUpperCase()]
  return number !== null && number >= 0 && number <= 100 && label ? label : null
}

const heartRate = record => {
  const bpm = numeric(record.heartRateBpm)
  const status = String(record.physiologyStatus || '').toUpperCase()
  const quality = String(record.heartRateQuality || '').toUpperCase()
  const confidence = numeric(record.heartRateConfidence)
  if (bpm === null || bpm < 30 || bpm > 240) return null
  if (status && status !== 'VALID') return null
  if (['LOW', 'INVALID', 'UNAVAILABLE', 'FAILED'].includes(quality)) return null
  if (confidence !== null && confidence <= 0) return null
  return Math.round(bpm)
}

const usableRecords = (records, archiveId) => {
  if (!Array.isArray(records) || archiveId === null || archiveId === undefined) return null
  const expectedId = String(archiveId)
  return records
    .filter(record => record && String(record.archiveId) === expectedId)
    .filter(record => !record.recordStatus || FINISHED.has(String(record.recordStatus).toUpperCase()))
    .map(record => {
      const stress = level(record.stressScore, record.stressLevel)
      const fatigue = level(record.fatigueScore, record.fatigueLevel)
      return {
        record,
        heartRate: heartRate(record),
        stress,
        stressScore: stress === null ? null : numeric(record.stressScore),
        fatigue,
        fatigueScore: fatigue === null ? null : numeric(record.fatigueScore)
      }
    })
    .filter(item => item.heartRate !== null || item.stress !== null || item.fatigue !== null)
    .sort((a, b) => {
      const timeA = Date.parse(a.record.measuredAt || a.record.createTime || '') || 0
      const timeB = Date.parse(b.record.measuredAt || b.record.createTime || '') || 0
      return timeB - timeA || Number(b.record.recordId || 0) - Number(a.record.recordId || 0)
    })

}

export function selectLatestPsychSummary(records, archiveId) {
  const latest = usableRecords(records, archiveId)?.[0]
  if (!latest) return null
  return {
    measuredAt: latest.record.measuredAt || latest.record.createTime || '',
    heartRate: latest.heartRate,
    stress: latest.stress,
    fatigue: latest.fatigue
  }
}

export function buildPsychReportData(records, archiveId) {
  const candidates = usableRecords(records, archiveId)
  if (!candidates?.length) return null
  const summary = selectLatestPsychSummary(records, archiveId)
  return {
    summary,
    checkupId: candidates[0].record.checkupId || null,
    trend: candidates.slice(0, 6).reverse().map(item => ({
      measuredAt: item.record.measuredAt || item.record.createTime || '',
      heartRate: item.heartRate,
      stress: item.stress,
      fatigue: item.fatigue
    }))
  }
}

export function buildPsychHistoryData(records, archiveId, limit = 12) {
  const candidates = usableRecords(records, archiveId)
  if (!candidates?.length) return null
  const latest = candidates[0]
  const points = candidates.slice(0, Math.max(1, limit)).reverse().map(item => ({
    measuredAt: item.record.measuredAt || item.record.createTime || '',
    heartRate: item.heartRate,
    stressScore: item.stressScore,
    stress: item.stress,
    fatigueScore: item.fatigueScore,
    fatigue: item.fatigue
  }))
  return {
    latest: {
      ...latest.record,
      measuredAt: latest.record.measuredAt || latest.record.createTime || '',
      checkType: 'STRESS_FATIGUE',
      heartRate: latest.heartRate,
      stress: latest.stress,
      fatigue: latest.fatigue
    },
    points
  }
}

const formatPsychAiInsight = insight => {
  if (!insight) return ''
  const sections = []
  if (insight.status) sections.push(`**${insight.status}**`)
  if (insight.summary) sections.push(insight.summary)
  if (insight.context) sections.push(`**近期表现：** ${insight.context}`)
  if (insight.advice?.length) {
    sections.push(`**建议：**\n${insight.advice.map(item => `- ${item}`).join('\n')}`)
  }
  return sections.join('\n\n')
}

export function loadPsychHistoryInsight({ records, archiveId }) {
  const history = buildPsychHistoryData(records, archiveId)
  if (!history?.latest) {
    return { history, insight: null, aiSuggestion: '' }
  }
  const insight = extractPsychAiInsight({ record: history.latest }, archiveId)
  return {
    history,
    insight,
    aiSuggestion: formatPsychAiInsight(insight)
  }
}

const asObject = value => {
  if (value && typeof value === 'object' && !Array.isArray(value)) return value
  if (typeof value !== 'string') return {}
  try {
    const parsed = JSON.parse(value)
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
  } catch {
    return {}
  }
}

const asList = value => {
  if (Array.isArray(value)) return value
  if (typeof value !== 'string') return []
  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

const mergeObjects = (...values) => values.reduce((result, value) => {
  Object.entries(asObject(value)).forEach(([key, current]) => {
    if (Array.isArray(current)) {
      if (current.length) result[key] = current
    } else if (current && typeof current === 'object') {
      result[key] = mergeObjects(result[key], current)
    } else if (current !== null && current !== undefined && current !== '') {
      result[key] = current
    }
  })
  return result
}, {})

const unwrapReport = value => {
  let report = asObject(value)
  for (let index = 0; index < 3; index += 1) {
    if (report.assessment || report.comprehensiveAssessment || report.physiology) break
    if (!report.data && !report.result) break
    report = asObject(report.data || report.result)
  }
  return report
}

const technicalText = /\b(?:POS|CHROM|LGI|PBV|OMIT|PERCLOS|RMSSD|SDNN|pNN50|ROI|SNR|rPPG|HRV)\b|LF\s*\/\s*HF|置信度|信噪比|算法/i
const cleanText = value => {
  if (typeof value !== 'string') return ''
  const text = value.replace(/\*\*|#{1,6}\s*/g, '')
    .replace(/^\s*(?:[-•]\s+|\d+[.、]\s*)/, '').replace(/\s+/g, ' ').trim()
  return technicalText.test(text) ? '' : text
}

const shortText = (value, maxLength) => {
  const text = cleanText(value)
  if (text.length <= maxLength) return text
  const firstSentence = text.match(/^[^。！？；;]+[。！？；;]?/u)?.[0] || ''
  return firstSentence.length <= maxLength ? firstSentence.trim() : ''
}

const adviceText = value => {
  const source = typeof value === 'string' ? value : value?.text || value?.description || value?.observation || ''
  const original = source.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim()
  const label = original.match(/^【[^】]+】/)?.[0] || ''
  const body = original.slice(label.length).trim()
  const actionIndex = body.search(/建议|推荐/)
  const action = actionIndex >= 0 ? `${label}${body.slice(actionIndex)}` : original
  const text = cleanText(action)
  if (text.length <= 160) return text
  const first = text.match(/^[^。！？；;]+[。！？；;]/u)?.[0]?.trim() || ''
  if (first && first.length <= 190) return first.replace(/[；;]$/, '。')
  return ''
}

export function extractPsychAiInsight(response, archiveId) {
  const record = response?.record
  if (!record || String(record.archiveId) !== String(archiveId)) return null
  const report = mergeObjects(unwrapReport(record.reportJson), unwrapReport(response.analysisResult))
  const questionnaire = mergeObjects(asObject(record.questionnaireJson), asObject(report.questionnaire))
  const questionnaireSkipped = questionnaire.status === 'SKIPPED'
  const assessment = asObject(report.assessment)
  const comprehensive = mergeObjects(report.comprehensiveAssessment, assessment.comprehensive)
  const guidance = asObject(assessment.personalizedGuidance)
  const status = String(comprehensive.statusCode || '').toUpperCase()
  const summary = status === 'INSUFFICIENT_EVIDENCE'
    ? shortText(comprehensive.summary, 120) || '本次证据不足，暂无法形成可靠的状态观察，建议复测。'
    : shortText(comprehensive.summary || record.comprehensiveAssessment || record.conclusion, 120)
  const context = questionnaireSkipped ? '' : shortText(comprehensive.dailyManifestations, 200)
  const advice = [
    ...(Array.isArray(comprehensive.lifestyleAdvice) ? comprehensive.lifestyleAdvice : []),
    ...asList(record.lifestyleAdviceJson),
    ...(Array.isArray(guidance.actions) ? guidance.actions.map(item => item?.detail || item?.title) : []),
    ...(Array.isArray(assessment.recommendations) ? assessment.recommendations : []),
  ].map(adviceText).filter(Boolean)
  if (!advice.length && record.suggestion) advice.push(adviceText(record.suggestion))
  const uniqueAdvice = [...new Set(advice)].slice(0, 4)
  if (!summary && !context && !uniqueAdvice.length) return null
  return {
    summary,
    ...(status === 'INSUFFICIENT_EVIDENCE' ? { status: '需复测' } : {}),
    ...(context ? { context } : {}),
    advice: uniqueAdvice
  }
}

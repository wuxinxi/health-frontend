const parseJson = (value) => {
  if (!value) return {}
  if (typeof value === 'object') return value
  try {
    const parsed = JSON.parse(value)
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch (error) {
    console.error('Failed to parse stress-fatigue report JSON', error)
    return {}
  }
}

const isObject = value => value && typeof value === 'object' && !Array.isArray(value)

// 接口在不同版本中可能同时返回“简化 analysisResult”和完整 reportJson。
// 空对象、空数组和 null 不应覆盖完整快照中的同名字段。
const mergeObjects = (...values) => values.reduce((result, value) => {
  if (!isObject(value)) return result
  Object.entries(value).forEach(([key, current]) => {
    if (isObject(current) && isObject(result[key])) {
      result[key] = mergeObjects(result[key], current)
    } else if (Array.isArray(current)) {
      if (current.length) result[key] = current
    } else if (current !== null && current !== undefined && current !== '') {
      result[key] = current
    }
  })
  return result
}, {})

const unwrapReport = value => {
  let current = parseJson(value)
  for (let i = 0; i < 3; i += 1) {
    if (isObject(current) && (current.assessment || current.physiology || current.facialBehavior || current.visualizations)) return current
    if (isObject(current) && isObject(current.data)) {
      current = current.data
      continue
    }
    if (isObject(current) && isObject(current.result)) {
      current = current.result
      continue
    }
    break
  }
  return isObject(current) ? current : {}
}

const finite = (...values) => {
  for (const value of values) {
    if (value === null || value === undefined || value === '') continue
    const number = Number(value)
    if (Number.isFinite(number)) return number
  }
  return null
}

const percent = (value) => {
  const number = finite(value)
  if (number === null) return null
  return Math.max(0, Math.min(100, number >= 0 && number <= 1 ? number * 100 : number))
}

const formatValue = (value, unit = '', digits = 1) => {
  const number = finite(value)
  return number === null ? '—' : `${number.toFixed(digits)}${unit}`
}

const formatConfidence = (value) => {
  const number = percent(value)
  return number === null ? '—' : `${number.toFixed(0)}%`
}

const asArray = (value) => Array.isArray(value) ? value : []

const textList = (value) => asArray(value)
  .map(item => typeof item === 'string' ? item : item?.text || item?.description || item?.observation)
  .filter(Boolean)

const visualFromRadar = (report) => asArray(report?.visualizations?.radar?.dimensions)
  .reduce((result, item) => {
    const key = item?.key
    if (!key) return result
    const score = finite(item?.score, item?.value)
    const metric = { ...item }
    if (score !== null) metric.score = score
    result[key] = metric
    return result
  }, {})

const profileForDisplay = (profile) => {
  if (!profile) return null
  return {
    title: profile.title || '',
    description: profile.description || '',
    rows: asArray(profile.dimensions).map(item => ({
      label: item.label || item.key,
      value: finite(item.value),
      level: item.level || '',
      confidence: formatConfidence(item.confidence)
    }))
  }
}

const profileValue = (profile, key) => finite(
  asArray(profile?.dimensions).find(item => item?.key === key)?.value
)

/**
 * 把管理端和 H5 共用的压力/疲劳报告响应映射为展示模型。
 * 视频/生理观察与问卷自评分别返回，问卷不能回退为观察结论。
 */
export function mapStressFatigueReport(data = {}, analysisResult, session, fallbackTime = '') {
  const storedReport = unwrapReport(data.reportJson)
  const liveReport = unwrapReport(analysisResult)
  const report = mergeObjects(storedReport, liveReport)
  const physiology = mergeObjects(parseJson(data.physiologyJson), report.physiology)
  const behavior = mergeObjects(parseJson(data.behaviorJson), report.facialBehavior)
  const questionnaire = mergeObjects(parseJson(data.questionnaireJson), report.questionnaire)
  const questionnaireSkipped = questionnaire.status === 'SKIPPED'
  const assessment = mergeObjects(report.assessment)
  const visual = mergeObjects(
    parseJson(data.visualAssessmentJson),
    report.vision,
    visualFromRadar(report),
    assessment.visual
  )
  const comprehensive = mergeObjects(report.comprehensiveAssessment, assessment.comprehensive)
  const heartRate = mergeObjects(physiology.heartRate)
  const metrics = physiology.rppgMetrics || {}
  const hrv = metrics.hrv || {}
  const pulseInterval = metrics.pulseIntervalVariation || {}
  const respiration = metrics.respiration || {}
  const pulseAmplitude = metrics.pulseAmplitude || {}
  const eye = behavior.eye || {}
  const mouth = behavior.mouth || {}
  const yawnCount = finite(mouth.suspectedYawnCount, data.suspectedYawnCount)
  const headPose = behavior.headPose || {}
  const quality = report.capture?.quality || {}
  const trend = (physiology.trend?.series || []).find(item => item.key === 'heart_rate')
  const trendValues = (trend?.points || []).map(point => ({
    value: finite(point?.value, point?.bpm, point?.y),
    offsetSec: finite(point?.offsetSec, point?.timeSec, point?.x)
  }))
  const stateSpectrum = report.profiles?.stateSpectrum?.dimensions || []
  const capability = report.profiles?.capability
  const burden = report.profiles?.burden
  const reportBasis = [
    ...textList(assessment.observations),
    ...textList(assessment.evidence),
    ...textList(report.observations),
    ...textList(report.evidence),
    ...textList(visual.evidence),
    ...['eyeFatigue', 'expressionTension', 'motionStability', 'alertness']
      .flatMap(key => textList(visual[key]?.evidence))
  ]
  const storedBasis = [
    ...textList(parseJson(data.observationsJson)),
    ...textList(parseJson(data.evidenceJson))
  ]
  const basis = (reportBasis.length ? reportBasis : storedBasis)
    .filter((value, index, values) => values.indexOf(value) === index)
  const lifestyleAdvice = [
    ...textList(comprehensive.lifestyleAdvice),
    ...textList(parseJson(data.lifestyleAdviceJson)),
    ...textList(assessment.recommendations),
    ...textList(report.recommendations),
    ...textList(parseJson(data.recommendationsJson))
  ].filter((value, index, values) => values.indexOf(value) === index)
  const reportStatus = session?.status || report.status || data.validityStatus
  const physiologyRejected = physiology.status && physiology.status !== 'VALID'

  return {
    reportTime: data.measuredAt || data.createTime || fallbackTime,
    archiveId: data.archiveId,
    reportData: {
      heartRate: finite(heartRate.bpm, data.heartRateBpm),
      pressure: {
        value: finite(assessment.stress?.score, data.stressScore),
        level: assessment.stress?.level || data.stressLevel || '暂不可用'
      },
      fatigue: {
        value: finite(assessment.fatigue?.score, data.fatigueScore),
        level: assessment.fatigue?.level || data.fatigueLevel || '暂不可用'
      },
      features: [
        { label: '眼部疲劳表现', value: finite(visual.eyeFatigue?.score, data.eyeFatigueScore, profileValue(burden, 'eyeFatigue')) },
        { label: '表情紧张表现', value: finite(visual.expressionTension?.score, data.expressionTensionScore, profileValue(burden, 'expressionTension')) },
        { label: '帧间姿态一致性', value: finite(visual.motionStability?.score, data.motionStabilityScore, profileValue(capability, 'motionStability')) },
        { label: '外观警觉表现', value: finite(visual.alertness?.score, data.alertnessScore, profileValue(capability, 'alertness')) }
      ],
      radarData: [
        finite(visual.eyeFatigue?.score, data.eyeFatigueScore, profileValue(burden, 'eyeFatigue')),
        finite(visual.alertness?.score, data.alertnessScore, profileValue(capability, 'alertness')),
        finite(visual.motionStability?.score, data.motionStabilityScore, profileValue(capability, 'motionStability')),
        finite(visual.expressionTension?.score, data.expressionTensionScore, profileValue(burden, 'expressionTension'))
      ],
      hrSeries: trendValues,
      selfReport: {
        statusLabel: questionnaireSkipped ? '' : (questionnaire.stateLabel || data.questionnaireStateLabel || ''),
        totalScore: questionnaireSkipped ? null : finite(questionnaire.totalScore, data.questionnaireTotalScore),
        maxScore: questionnaireSkipped ? null : finite(questionnaire.maxScore, data.questionnaireMaxScore)
      },
      telemetry: {
        signalQuality: percent(physiology.signalQualityScore ?? data.signalQualityScore),
        faceDetection: percent(quality.faceDetectionRatio),
        effectiveSkin: percent(quality.validRoiRatio)
      },
      capture: {
        durationSec: finite(report.capture?.video?.durationSec),
        fps: finite(report.capture?.video?.fps),
        frameCount: finite(report.capture?.video?.frameCount)
      },
      physiology: {
        hrv: {
          meanNn: formatValue(hrv.meanNnMs, ' ms'),
          rmssd: formatValue(hrv.rmssdMs, ' ms'),
          sdnn: formatValue(hrv.sdnnMs, ' ms'),
          pNN50: formatValue(hrv.pnn50Percent, '%'),
          lfhf: formatValue(hrv.lfHf),
          validBeatCount: formatValue(hrv.validBeatCount, ' 次', 0),
          windowSec: formatValue(hrv.windowSec, ' s'),
          confidence: formatConfidence(hrv.confidence)
        },
        pulseInterval: {
          std: formatValue(pulseInterval.stdMs, ' ms'),
          cv: formatValue(pulseInterval.cvPercent, '%'),
          validCount: formatValue(pulseInterval.validIntervalCount, ' 个', 0),
          confidence: formatConfidence(pulseInterval.confidence)
        },
        respiration: {
          rate: formatValue(respiration.ratePerMin, ' 次/分钟'),
          confidence: formatConfidence(respiration.confidence)
        },
        pulseAmplitude: {
          median: formatValue(pulseAmplitude.medianNormalized),
          cv: formatValue(pulseAmplitude.cvPercent, '%'),
          confidence: formatConfidence(pulseAmplitude.confidence)
        }
      },
      behavior: {
        blinkRate: formatValue(finite(eye.perclos, data.perclosPercent), '%'), blinkConf: formatConfidence(behavior.confidence ?? data.behaviorConfidence),
        blinkFreq: formatValue(finite(eye.blinkRatePerMin, data.blinkRatePerMin), ' 次/分钟'), blinkFreqConf: formatConfidence(behavior.confidence ?? data.behaviorConfidence),
        maxCloseEye: formatValue(finite(eye.longestClosureMs, data.longestEyeClosureMs), ' ms'), maxCloseEyeConf: formatConfidence(behavior.confidence ?? data.behaviorConfidence),
        longCloseEvent: formatValue(finite(eye.longClosureCount, data.longEyeClosureCount), ' 次', 0), longCloseEventConf: formatConfidence(behavior.confidence ?? data.behaviorConfidence),
        mouthOpen: formatValue(finite(percent(mouth.mouthOpenRatio), data.mouthOpenPercent), '%'), mouthOpenConf: formatConfidence(behavior.confidence ?? data.behaviorConfidence),
        yawnEvent: yawnCount !== null && yawnCount > 0 ? formatValue(yawnCount, ' 次', 0) : '',
        yawnEventConf: formatConfidence(behavior.confidence ?? data.behaviorConfidence),
        frontalFace: formatValue(finite(percent(headPose.frontalRatio), data.frontalRatioPercent), '%'), frontalFaceConf: formatConfidence(behavior.confidence ?? data.behaviorConfidence),
        headStability: formatValue(percent(headPose.stabilityScore ?? data.headPoseStabilityScore), ' 分'), headStabilityConf: formatConfidence(behavior.confidence ?? data.behaviorConfidence)
      },
      consensusList: (physiology.methods || []).map(method => ({
        algo: method.method,
        hr: formatValue(method.bpm, ' bpm'),
        snr: formatValue(method.snrDb, ' dB'),
        periodicity: formatValue(percent(method.periodicity), '%'),
        status: method.selected ? '已纳入' : '未纳入'
      })),
      spectrum: stateSpectrum.map(item => ({
        label: item.label || item.key,
        value: finite(item.value),
        confidence: finite(item.confidence)
      })),
      basis,
      advice: assessment.overall?.suggestion || comprehensive.autonomicObservation || '',
      assessment: {
        statusCode: comprehensive.statusCode || 'INSUFFICIENT_EVIDENCE',
        statusLabel: comprehensive.statusLabel || '证据不足',
        summary: comprehensive.summary || '本次没有形成可靠的可见状态观察，建议复测。',
        autonomicObservation: comprehensive.autonomicObservation || '',
        dailyManifestations: questionnaireSkipped ? '' : (comprehensive.dailyManifestations || ''),
        lifestyleAdvice,
        disclaimer: assessment.disclaimer || data.disclaimer || ''
      },
      appReport: {
        status: reportStatus,
        limited: ['LOW_CONFIDENCE', 'FAILED', 'RETAKE_REQUIRED'].includes(reportStatus) || physiologyRejected,
        reviewRequired: Boolean(report.qualityReview?.required || report.qualityReview?.clientRppg?.clientReviewRequired || data.clientReviewRequired),
        localBpm: finite(report.qualityReview?.clientRppg?.localBpm, data.clientHeartRateBpm),
        serverBpm: finite(report.qualityReview?.clientRppg?.serverBpm, data.heartRateBpm),
        capability: profileForDisplay(capability),
        burden: profileForDisplay(burden),
        guidance: {
          summary: assessment.personalizedGuidance?.summary || '',
          followUp: assessment.personalizedGuidance?.followUp || '',
          actions: asArray(assessment.personalizedGuidance?.actions).map(action => ({
            label: action.title || action.code,
            value: action.detail || '',
            note: action.evidence || ''
          }))
        },
        limitations: textList(report.limitations),
        sessionId: session?.sessionId || data.sessionId,
        algorithm: session?.algorithmVersion || report.provenance?.analysisVersion || data.rppgAlgorithmVersion,
        createdAt: session?.createTime || data.measuredAt || data.createTime
      }
    }
  }
}

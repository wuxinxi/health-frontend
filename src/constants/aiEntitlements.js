export const AI_ENTITLEMENTS = {
  CLOUD_CHAT: {
    code: 'cloud.ai.chat',
    legacyField: 'cloudAiChatEnabled',
    tier: 'basic',
    upgradeReason: 'cloudChat',
    i18nKey: 'aiConfig.cloudAiChat'
  },
  CLOUD_IMAGE: {
    code: 'cloud.ai.image',
    legacyField: 'cloudAiImageEnabled',
    tier: 'premium',
    upgradeReason: 'image',
    i18nKey: 'aiConfig.cloudAiImage'
  },
  CLOUD_FILE: {
    code: 'cloud.ai.file',
    legacyField: 'cloudAiFileEnabled',
    tier: 'premium',
    upgradeReason: 'file',
    i18nKey: 'aiConfig.cloudAiFile'
  },
  CLOUD_TTS: {
    code: 'cloud.ai.tts',
    legacyField: 'cloudAiTtsEnabled',
    tier: 'premium',
    upgradeReason: 'tts',
    i18nKey: 'aiConfig.cloudAiTts'
  },
  TONGUE_DIAGNOSIS_CHAT: {
    code: 'tongue.diagnosis.chat',
    legacyField: 'tongueDiagnosisChatEnabled',
    tier: 'premium',
    upgradeReason: 'tongueChat',
    i18nKey: 'aiConfig.tongueDiagnosisChat'
  },
  RISK_ASSESSMENT_CHAT: {
    code: 'risk.assessment.chat',
    legacyField: 'riskAssessmentChatEnabled',
    tier: 'premium',
    upgradeReason: 'riskChat',
    i18nKey: 'aiConfig.riskAssessmentChat'
  }
}

export const AI_ENTITLEMENT_LIST = Object.values(AI_ENTITLEMENTS)

export const AI_BASIC_ENTITLEMENTS = AI_ENTITLEMENT_LIST.filter(e => e.tier === 'basic')

export const AI_PREMIUM_ENTITLEMENTS = AI_ENTITLEMENT_LIST.filter(e => e.tier === 'premium')

export function normalizeEntitlements(rawEntitlements = [], legacySource = {}) {
  const enabledByCode = new Map()
  if (Array.isArray(rawEntitlements)) {
    rawEntitlements.forEach(item => {
      if (item?.code) {
        enabledByCode.set(item.code, item.enabled !== false && item.enabled !== 0)
      }
    })
  }

  return AI_ENTITLEMENT_LIST.reduce((result, entitlement) => {
    if (enabledByCode.has(entitlement.code)) {
      result[entitlement.legacyField] = enabledByCode.get(entitlement.code)
    } else {
      const legacyValue = legacySource?.[entitlement.legacyField]
      result[entitlement.legacyField] = legacyValue !== false && legacyValue !== 0
    }
    return result
  }, {})
}

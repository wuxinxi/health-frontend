import { computed, reactive } from 'vue'

const upgradeState = reactive({
  visible: false,
  reason: 'config',
  sourceMessage: '',
  context: {}
})

const ERROR_REASON_MAP = {
  AI_CONFIG_NOT_AVAILABLE: 'config',
  AI_QUOTA_EXHAUSTED: 'quota',
  AI_CLOUD_CHAT_DISABLED: 'cloudChat',
  AI_CLOUD_IMAGE_DISABLED: 'image',
  AI_CLOUD_FILE_DISABLED: 'file',
  AI_CLOUD_TTS_DISABLED: 'tts',
  AI_TONGUE_DIAGNOSIS_CHAT_DISABLED: 'tongueChat',
  AI_RISK_ASSESSMENT_CHAT_DISABLED: 'riskChat',
  'cloud.ai.chat': 'cloudChat',
  'cloud.ai.image': 'image',
  'cloud.ai.file': 'file',
  'cloud.ai.tts': 'tts',
  'tongue.diagnosis.chat': 'tongueChat',
  'risk.assessment.chat': 'riskChat'
}

const REASON_SET = new Set(Object.values(ERROR_REASON_MAP))

export function normalizeAiUpgradeReason(value) {
  if (!value) return null
  const text = String(value).trim()
  if (!text) return null
  if (REASON_SET.has(text)) return text
  return ERROR_REASON_MAP[text] || null
}

export function isAiUpgradeMessage(value) {
  return Boolean(normalizeAiUpgradeReason(value))
}

export function useAiUpgradeGuide() {
  const currentReason = computed(() => upgradeState.reason || 'config')

  function openUpgradeGuide(reason, options = {}) {
    upgradeState.reason = normalizeAiUpgradeReason(reason) || reason || 'config'
    upgradeState.sourceMessage = options.sourceMessage || String(reason || '')
    upgradeState.context = options.context || {}
    upgradeState.visible = true
  }

  function closeUpgradeGuide() {
    upgradeState.visible = false
  }

  function showUpgradeForMessage(message, options = {}) {
    const reason = normalizeAiUpgradeReason(message)
    if (!reason) {
      return false
    }
    openUpgradeGuide(reason, {
      ...options,
      sourceMessage: String(message || '')
    })
    return true
  }

  return {
    upgradeState,
    currentReason,
    openUpgradeGuide,
    closeUpgradeGuide,
    showUpgradeForMessage,
    normalizeAiUpgradeReason,
    isAiUpgradeMessage
  }
}

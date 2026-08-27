<template>
  <div class="app-container tts-config-page">
    <div class="page-heading">
      <div class="heading-copy">
        <div class="heading-eyebrow">
          <span class="eyebrow-mark"><el-icon><Microphone /></el-icon></span>
          <span>{{ $t('aiTts.platformLabel') }}</span>
        </div>
        <h2>{{ $t('aiTts.title') }}</h2>
        <p>{{ $t('aiTts.subtitle') }}</p>
      </div>
      <div class="global-status" :class="{ 'is-disabled': form.enabled !== 1 }">
        <span class="status-dot"></span>
        <div class="status-copy">
          <strong>{{ form.enabled === 1 ? $t('aiTts.serviceOnline') : $t('aiTts.serviceOffline') }}</strong>
          <small>{{ $t('aiTts.globalSwitchHint') }}</small>
        </div>
        <el-switch v-model="form.enabled" :active-value="1" :inactive-value="0" />
      </div>
    </div>

    <el-form ref="formRef" v-loading="loading" :model="form" :rules="rules" label-width="150px" class="tts-form">
      <div class="tts-primary-grid">
        <el-card shadow="never" class="tts-section voice-section">
          <div class="section-heading">
            <span class="section-icon"><el-icon><Microphone /></el-icon></span>
            <div class="section-heading-copy">
              <strong>{{ $t('aiTts.voiceTitle') }}</strong>
              <small>{{ $t('aiTts.basicTip') }}</small>
            </div>
            <el-tag v-if="form.modelId" type="info" effect="plain" class="model-chip">{{ form.modelId }}</el-tag>
          </div>
          <div class="voice-hero">
            <div class="voice-orb"><el-icon><Microphone /></el-icon></div>
            <div class="voice-identity">
              <span>{{ $t('aiTts.selectedVoice') }}</span>
              <strong>{{ form.voiceId || '-' }}</strong>
              <small>{{ $t('aiTts.voiceTip') }}</small>
            </div>
          </div>
          <el-form-item :label="$t('aiTts.configName')" prop="configName">
            <el-input v-model="form.configName" :placeholder="$t('aiTts.configNamePlaceholder')" />
          </el-form-item>
          <el-form-item :label="$t('aiTts.modelId')" prop="modelId">
            <el-select v-model="form.modelId" style="width: 100%" :placeholder="$t('aiTts.modelIdPlaceholder')" @change="handleModelChange">
              <el-option v-for="model in modelOptions" :key="model.value" :label="model.label" :value="model.value" />
            </el-select>
          </el-form-item>
          <el-form-item :label="$t('aiTts.voiceId')" prop="voiceId">
            <el-select v-model="form.voiceId" filterable allow-create default-first-option popper-class="tts-voice-popper" style="width: 100%"
              :placeholder="$t('aiTts.voicePlaceholder')">
              <el-option v-for="voice in voiceOptions" :key="voice.voiceId" :label="voice.voiceName + ' (' + voice.voiceId + ')'" :value="voice.voiceId">
                <div class="voice-option">
                  <span class="voice-option-icon">
                    <el-icon><Microphone /></el-icon>
                  </span>
                  <div class="voice-option-main">
                    <div class="voice-option-title">
                      <strong>{{ voice.voiceName }}</strong>
                      <span v-if="voice.gender" class="voice-option-tag">{{ voice.gender }}</span>
                      <span v-if="voice.age" class="voice-option-tag">{{ voice.age }}岁</span>
                    </div>
                    <small class="voice-option-id">{{ voice.voiceId }}</small>
                    <div class="voice-option-meta">
                      <span>{{ voice.traits || '官方系统音色' }}</span>
                      <span class="voice-option-language">{{ voice.languages || '-' }}</span>
                    </div>
                  </div>
                </div>
              </el-option>
            </el-select>
          </el-form-item>
        </el-card>

        <el-card shadow="never" class="tts-section preview-section">
          <div class="section-heading">
            <span class="section-icon warm"><el-icon><SetUp /></el-icon></span>
            <div class="section-heading-copy">
              <strong>{{ $t('aiTts.previewTitle') }}</strong>
              <small>{{ $t('aiTts.playbackTip') }}</small>
            </div>
          </div>
          <el-input v-model="previewText" type="textarea" :rows="2" maxlength="160" show-word-limit
            :placeholder="$t('aiTts.previewPlaceholder')" />
          <div class="preview-meta">
            <span>{{ $t('aiTts.previewTip') }}</span>
            <el-select v-model="previewLanguage" style="width: 132px">
              <el-option :label="$t('aiTts.chinese')" value="zh-CN" />
              <el-option :label="$t('aiTts.english')" value="en-US" />
            </el-select>
          </div>
          <div class="preview-actions">
            <span class="preview-proof" :class="{ 'is-verified': previewVerified }">
              <el-icon><CircleCheck v-if="previewVerified" /><Warning v-else /></el-icon>
              {{ previewVerified ? $t('aiTts.previewVerified') : $t('aiTts.previewRequired') }}
            </span>
            <el-button type="primary" plain :loading="previewing" :disabled="!form.enabled" icon="VideoPlay" @click="handlePreview">
              {{ previewing ? $t('aiTts.previewing') : $t('aiTts.preview') }}
            </el-button>
            <el-button v-if="playing" plain icon="VideoPause" @click="stopPreview">{{ $t('aiTts.stop') }}</el-button>
          </div>
        </el-card>
      </div>

      <el-card shadow="never" class="tts-section playback-section">
        <div class="section-heading">
          <span class="section-icon muted"><el-icon><SetUp /></el-icon></span>
          <div class="section-heading-copy">
            <strong>{{ $t('aiTts.playbackTitle') }}</strong>
            <small>{{ $t('aiTts.playbackTip') }}</small>
          </div>
        </div>
        <el-row :gutter="36">
          <el-col :xs="24" :md="8">
            <el-form-item :label="$t('aiTts.volume')" prop="volume">
              <el-slider v-model="form.volume" :min="0" :max="100" show-input />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="8">
            <el-form-item :label="$t('aiTts.speechRate')" prop="speechRate">
              <el-slider v-model="form.speechRate" :min="0.5" :max="2" :step="0.1" show-input />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="8">
            <el-form-item :label="$t('aiTts.pitchRate')" prop="pitchRate">
              <el-slider v-model="form.pitchRate" :min="0.5" :max="2" :step="0.1" show-input />
            </el-form-item>
          </el-col>
        </el-row>
      </el-card>

      <el-card shadow="never" class="tts-section advanced-section">
        <div class="section-heading">
          <span class="section-icon muted"><el-icon><Operation /></el-icon></span>
          <div class="section-heading-copy">
            <strong>{{ $t('aiTts.advancedTitle') }}</strong>
            <small>{{ $t('aiTts.advancedTip') }}</small>
          </div>
        </div>
        <el-row :gutter="28">
          <el-col :xs="24" :sm="12" :md="6">
            <el-form-item :label="$t('aiTts.inactivityTimeout')" prop="inactivityTimeoutMs">
              <el-input-number v-model="form.inactivityTimeoutMs" :min="1000" :max="300000" :step="1000" controls-position="right" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12" :md="6">
            <el-form-item :label="$t('aiTts.maxTextCharacters')" prop="maxTextCharacters">
              <el-input-number v-model="form.maxTextCharacters" :min="256" :max="5000" controls-position="right" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12" :md="6">
            <el-form-item :label="$t('aiTts.maxTotalCharacters')" prop="maxTotalCharacters">
              <el-input-number v-model="form.maxTotalCharacters" :min="3000" :max="20000" controls-position="right" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12" :md="6">
            <el-form-item :label="$t('aiTts.maxConcurrentSessions')" prop="maxConcurrentSessions">
              <el-input-number v-model="form.maxConcurrentSessions" :min="1" :max="256" controls-position="right" />
            </el-form-item>
          </el-col>
        </el-row>
        <div class="advanced-note">{{ $t('aiTts.advancedNote') }}</div>
      </el-card>

      <div class="form-footer">
        <el-button type="primary" icon="Check" :loading="saving"
          :disabled="form.enabled === 1 && !previewVerified" @click="handleSave">
          {{ $t('aiTts.save') }}
        </el-button>
        <el-button icon="Refresh" @click="loadConfig">{{ $t('aiTts.reset') }}</el-button>
      </div>
    </el-form>
  </div>
</template>

<script setup>
import { getTtsConfig, listTtsVoices, previewTts, saveTtsConfig } from '@/api/health/ai/tts'
import { getCurrentLang } from '@/language'
import { CircleCheck, Microphone, Operation, SetUp, Warning } from '@element-plus/icons-vue'
import { getCurrentInstance, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'

const { proxy } = getCurrentInstance()
const loading = ref(false)
const formRef = ref()
const saving = ref(false)
const previewing = ref(false)
const playing = ref(false)
const previewVerified = ref(false)
const previewToken = ref('')
const previewLanguage = ref(getCurrentLang() === 'en_US' ? 'en-US' : 'zh-CN')
const previewText = ref('您好，欢迎使用智能健康管理服务。')
const voiceOptions = ref([])
const modelOptions = [
  { value: 'qwen-audio-3.0-tts-flash', label: 'qwen-audio-3.0-tts-flash（默认）' },
  { value: 'qwen-audio-3.0-tts-plus', label: 'qwen-audio-3.0-tts-plus' }
]
const defaultVoiceByModel = {
  'qwen-audio-3.0-tts-flash': 'longanhuan_v3.6',
  'qwen-audio-3.0-tts-plus': 'longanlingxin'
}
let previewAudio = null
let previewUrl = null

const form = reactive({
  id: null,
  configName: '',
  enabled: 1,
  modelId: 'qwen-audio-3.0-tts-flash',
  voiceId: 'longanhuan_v3.6',
  volume: 50,
  speechRate: 1,
  pitchRate: 1,
  inactivityTimeoutMs: 60000,
  maxTextCharacters: 1000,
  maxTotalCharacters: 5000,
  maxConcurrentSessions: 64,
  remark: ''
})

const rules = {
  configName: [{ required: true, message: proxy.$t('aiTts.configNameRequired'), trigger: 'blur' }],
  modelId: [{ required: true, message: proxy.$t('aiTts.modelRequired'), trigger: 'blur' }],
  voiceId: [{ required: true, message: proxy.$t('aiTts.voiceRequired'), trigger: 'change' }]
}

function applyConfig(data) {
  Object.keys(form).forEach(key => {
    if (data && data[key] !== undefined && data[key] !== null) form[key] = data[key]
  })
}

async function loadConfig() {
  invalidatePreview()
  loading.value = true
  try {
    const response = await getTtsConfig()
    applyConfig(response.data || {})
    await loadVoices()
  } finally {
    loading.value = false
  }
}

async function loadVoices(modelId = form.modelId) {
  if (!modelId) return []
  const response = await listTtsVoices(modelId)
  const options = response.data || []
  // 快速切换模型时，旧请求可能更晚返回，不能覆盖当前模型的音色目录。
  if (form.modelId === modelId) voiceOptions.value = options
  return options
}

async function handleModelChange(modelId) {
  const options = await loadVoices(modelId)
  if (form.modelId !== modelId) return
  const voiceIds = options.map(item => item.voiceId)
  if (!voiceIds.includes(form.voiceId)) {
    form.voiceId = defaultVoiceByModel[form.modelId] || voiceIds[0] || ''
  }
}

async function handlePreview() {
  stopPreview()
  previewVerified.value = false
  previewToken.value = ''
  previewing.value = true
  try {
    const response = await previewTts({
      modelId: form.modelId,
      voiceId: form.voiceId,
      languageTag: previewLanguage.value,
      text: previewText.value,
      volume: form.volume,
      speechRate: form.speechRate,
      pitchRate: form.pitchRate
    })
    const audioBlob = response?.data
    const proof = response?.headers?.['x-tts-preview-token'] || response?.headers?.get?.('x-tts-preview-token')
    if (!(audioBlob instanceof Blob) || !proof) {
      proxy.$modal.msgError(proxy.$t('aiTts.previewFailed'))
      return
    }
    previewUrl = URL.createObjectURL(audioBlob)
    previewAudio = new Audio(previewUrl)
    previewAudio.onended = () => { playing.value = false }
    previewAudio.onerror = () => { playing.value = false; proxy.$modal.msgError(proxy.$t('aiTts.previewFailed')) }
    await previewAudio.play()
    playing.value = true
    previewToken.value = proof
    previewVerified.value = true
  } finally {
    previewing.value = false
  }
}

function invalidatePreview() {
  previewToken.value = ''
  previewVerified.value = false
  stopPreview()
}

function stopPreview() {
  if (previewAudio) {
    previewAudio.pause()
    previewAudio.currentTime = 0
    previewAudio = null
  }
  if (previewUrl) {
    URL.revokeObjectURL(previewUrl)
    previewUrl = null
  }
  playing.value = false
}

async function handleSave() {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  if (form.maxTotalCharacters < form.maxTextCharacters) {
    proxy.$modal.msgError(proxy.$t('aiTts.totalCharactersInvalid'))
    return
  }
  if (form.enabled === 1 && !previewToken.value) {
    proxy.$modal.msgWarning(proxy.$t('aiTts.previewBeforeSave'))
    return
  }
  saving.value = true
  try {
    await saveTtsConfig({ ...form, previewToken: previewToken.value })
    proxy.$modal.msgSuccess(proxy.$t('views.editSuccess'))
    await loadConfig()
  } finally {
    saving.value = false
  }
}

watch(
  () => [form.modelId, form.voiceId, form.volume, form.speechRate, form.pitchRate],
  () => invalidatePreview()
)

onMounted(loadConfig)
onBeforeUnmount(stopPreview)
</script>

<style lang="scss" scoped>
.tts-config-page { min-height: calc(100vh - 84px); padding: 22px 24px 30px; background: #f4f7fb; }
.page-heading { display: flex; align-items: center; justify-content: space-between; gap: 24px; margin-bottom: 18px; padding: 22px 24px; border: 1px solid #e2eaf3; border-radius: 14px; background: #fff; box-shadow: 0 8px 24px rgba(31, 55, 84, 0.05); }
.heading-copy { min-width: 0; }
.heading-eyebrow { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; color: #4c78a8; font-size: 12px; font-weight: 700; }
.eyebrow-mark { display: inline-flex; align-items: center; justify-content: center; width: 26px; height: 26px; border-radius: 8px; color: #2777d3; background: #eaf3ff; font-size: 15px; }
.page-heading h2 { margin: 0; color: #1c2b3d; font-size: 25px; line-height: 1.25; letter-spacing: 0; }
.page-heading p { max-width: 720px; margin: 7px 0 0; color: #7d8da1; font-size: 13px; line-height: 1.6; }
.global-status { display: flex; align-items: center; gap: 12px; flex: none; min-width: 260px; padding: 12px 14px; border: 1px solid #cfe7dc; border-radius: 11px; background: #f3fbf6; }
.global-status.is-disabled { border-color: #e2e8f0; background: #f8fafc; }
.status-dot { width: 9px; height: 9px; flex: none; border-radius: 50%; background: #18a66a; box-shadow: 0 0 0 4px rgba(24, 166, 106, 0.12); }
.is-disabled .status-dot { background: #94a3b8; box-shadow: 0 0 0 4px rgba(148, 163, 184, 0.12); }
.status-copy { display: flex; flex: 1; min-width: 0; flex-direction: column; gap: 3px; }
.status-copy strong { color: #1f5139; font-size: 13px; }
.is-disabled .status-copy strong { color: #475569; }
.status-copy small { color: #8494a7; font-size: 11px; line-height: 1.4; }
.tts-primary-grid { display: grid; grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr); gap: 16px; }
.tts-section { margin-bottom: 16px; border: 1px solid #e2eaf3; border-radius: 13px; background: #fff; }
.tts-section :deep(.el-card__body) { padding: 20px 22px; }
.section-heading { display: flex; align-items: center; gap: 11px; margin-bottom: 20px; }
.section-heading-copy { min-width: 0; flex: 1; }
.section-heading strong { display: block; color: #26374a; font-size: 16px; line-height: 1.3; }
.section-heading small { display: block; margin-top: 4px; color: #92a0b0; font-size: 12px; font-weight: 400; line-height: 1.45; }
.section-icon { display: inline-flex; align-items: center; justify-content: center; width: 36px; height: 36px; flex: none; border-radius: 10px; background: #eaf4ff; color: #2777d3; font-size: 18px; }
.section-icon.warm { background: #fff5e6; color: #d88a21; }
.section-icon.muted { background: #f1f5f9; color: #64748b; }
.model-chip { max-width: 180px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.voice-hero { display: flex; align-items: center; gap: 15px; min-height: 96px; margin-bottom: 20px; padding: 16px; border: 1px solid #e1edf9; border-radius: 11px; background: #f7fbff; }
.voice-orb { display: inline-flex; align-items: center; justify-content: center; width: 58px; height: 58px; flex: none; border-radius: 50%; color: #fff; background: #2777d3; box-shadow: 0 8px 18px rgba(39, 119, 211, 0.2); font-size: 25px; }
.voice-identity { min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.voice-identity span { color: #7e91a8; font-size: 11px; }
.voice-identity strong { overflow: hidden; color: #21364f; font-size: 18px; text-overflow: ellipsis; white-space: nowrap; }
.voice-identity small { color: #93a1b0; font-size: 11px; line-height: 1.45; }
.voice-section :deep(.el-form-item) { margin-bottom: 16px; }
.voice-section :deep(.el-form-item:last-child) { margin-bottom: 0; }
.preview-section { display: flex; flex-direction: column; }
.preview-section :deep(.el-textarea__inner) { min-height: 126px !important; padding: 13px 14px; resize: vertical; border-color: #dce7f2; background: #fbfdff; line-height: 1.7; }
.preview-meta { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 10px; }
.preview-meta span { color: #91a0b0; font-size: 11px; line-height: 1.45; }
.preview-actions { display: flex; align-items: center; gap: 9px; margin-top: 15px; }
.preview-proof { display: inline-flex; align-items: center; min-width: 0; margin-right: auto; gap: 6px; color: #a06b20; font-size: 12px; }
.preview-proof.is-verified { color: #18875b; }
.playback-section :deep(.el-form-item) { margin-bottom: 4px; }
.playback-section :deep(.el-slider) { margin: 6px 8px 0 0; }
.advanced-section { background: #fbfcfe; }
.advanced-section :deep(.el-card__body) { padding-bottom: 16px; }
.field-tip, .advanced-note { color: #9aa7b6; font-size: 12px; line-height: 1.6; }
.advanced-note { margin-top: 4px; padding-top: 12px; border-top: 1px solid #edf2f7; }
:global(.tts-voice-popper) { padding: 7px !important; border: 1px solid #dce7f4 !important; border-radius: 12px !important; box-shadow: 0 12px 28px rgba(31, 55, 84, 0.14) !important; }
:global(.tts-voice-popper .el-select-dropdown__list) { padding: 0; }
:global(.tts-voice-popper .el-select-dropdown__item) { height: auto; min-height: 68px; margin: 3px 0; padding: 9px 11px; border-radius: 9px; color: #30445b; line-height: normal; }
:global(.tts-voice-popper .el-select-dropdown__item.hover), :global(.tts-voice-popper .el-select-dropdown__item:hover) { background: #f1f6fd; }
:global(.tts-voice-popper .el-select-dropdown__item.selected) { color: #1e67c9; background: #eaf3ff; }
.voice-option { display: flex; align-items: center; width: 100%; min-width: 0; gap: 11px; }
.voice-option-icon { display: inline-flex; align-items: center; justify-content: center; width: 34px; height: 34px; flex: none; border: 1px solid #cfe2f8; border-radius: 10px; color: #2878d5; background: #f4f9ff; font-size: 16px; }
.voice-option-main { display: flex; min-width: 0; flex: 1; flex-direction: column; gap: 3px; }
.voice-option-title { display: flex; align-items: center; min-width: 0; gap: 6px; }
.voice-option-title strong { overflow: hidden; color: #20364f; font-size: 14px; font-weight: 600; text-overflow: ellipsis; white-space: nowrap; }
.voice-option-tag { padding: 2px 6px; border-radius: 5px; color: #5a7da4; background: #edf4fb; font-size: 10px; line-height: 1.2; }
.voice-option-id { overflow: hidden; color: #9aa9ba; font-size: 10px; text-overflow: ellipsis; white-space: nowrap; }
.voice-option-meta { display: flex; align-items: center; justify-content: space-between; min-width: 0; gap: 10px; color: #72869c; font-size: 11px; line-height: 1.35; }
.voice-option-meta > span:first-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.voice-option-language { flex: none; color: #91a2b4; }
.form-footer { display: flex; justify-content: flex-end; gap: 10px; padding: 4px 0 8px; }
.form-footer :deep(.el-button--primary) { min-width: 112px; }
.advanced-section :deep(.el-input-number) { width: 100%; }

@media (max-width: 900px) {
  .page-heading { align-items: stretch; flex-direction: column; }
  .global-status { width: 100%; min-width: 0; }
  .tts-primary-grid { grid-template-columns: 1fr; }
}

@media (max-width: 600px) {
  .tts-config-page { padding: 14px; }
  .page-heading { padding: 18px; }
  .tts-section :deep(.el-card__body) { padding: 17px; }
  .form-footer { justify-content: stretch; }
  .form-footer .el-button { flex: 1; }
}
</style>

<template>
  <div class="health-chat-page">
    <button type="button" class="settings-fab" @click="showConfigPanel = true">
      <el-icon><Setting /></el-icon>
      <span>{{ $t('chat.showConfig') }}</span>
    </button>

    <div v-if="showConfigPanel" class="config-modal" @click.self="showConfigPanel = false">
      <section class="config-panel">
        <header class="config-panel__header">
          <div class="config-panel__heading">
            <p class="config-hero__eyebrow">{{ $t('chat.configDrawerTitle') }}</p>
            <h3>{{ $t('chat.configTitle') }}</h3>
            <span>{{ $t('chat.configHint') }}</span>
          </div>

          <div class="config-panel__header-side">
            <div class="config-session-card">
              <span class="config-session-card__label">{{ $t('chat.sessionStatus') }}</span>
              <strong>{{ multiTurnEnabled ? (sessionId || $t('chat.notStarted')) : $t('chat.singleTurnMode') }}</strong>
              <p>{{ streamEnabled ? $t('chat.streamMode') : $t('chat.normalMode') }}</p>
            </div>

            <button type="button" class="config-close" @click="showConfigPanel = false">
              <el-icon><Close /></el-icon>
            </button>
          </div>
        </header>

        <div class="config-panel__body">
          <div class="config-grid">
            <section class="config-card config-card--soft">
              <div class="config-title">
                <h3>{{ $t('chat.configTitle') }}</h3>
                <span>{{ $t('chat.configHint') }}</span>
              </div>

              <div class="toggle-group">
                <div class="toggle-row">
                  <div>
                    <strong>{{ $t('chat.streamOutput') }}</strong>
                    <p>{{ $t('chat.streamOutputDesc') }}</p>
                  </div>
                  <el-switch v-model="streamEnabled" />
                </div>

                <div class="toggle-row">
                  <div>
                    <strong>{{ $t('chat.multiTurn') }}</strong>
                    <p>{{ $t('chat.multiTurnDesc') }}</p>
                  </div>
                  <el-switch v-model="multiTurnEnabled" />
                </div>

                <div class="toggle-row">
                  <div>
                    <strong>{{ $t('chat.incrementalOutput') }}</strong>
                    <p>{{ $t('chat.incrementalOutputDesc') }}</p>
                  </div>
                  <el-switch v-model="incrementalOutput" :disabled="!streamEnabled" />
                </div>

                <div class="toggle-row">
                  <div>
                    <strong>{{ $t('chat.enableThinking') }}</strong>
                    <p>{{ $t('chat.enableThinkingDesc') }}</p>
                  </div>
                  <el-switch v-model="enableThinking" />
                </div>

                <div class="toggle-row">
                  <div>
                    <strong>{{ $t('chat.hasThoughts') }}</strong>
                    <p>{{ $t('chat.hasThoughtsDesc') }}</p>
                  </div>
                  <el-switch v-model="hasThoughts" />
                </div>
              </div>
            </section>

            <section class="config-card">
              <div class="config-title">
                <h3>{{ $t('chat.modelTitle') }}</h3>
                <span>{{ $t('chat.modelHint') }}</span>
              </div>

              <el-form label-position="top" class="compact-form">
                <el-form-item :label="$t('chat.modelId')">
                  <el-select
                    v-model="modelId"
                    filterable
                    allow-create
                    clearable
                    default-first-option
                    :placeholder="$t('chat.modelPlaceholder')"
                  >
                    <el-option
                      v-for="item in modelOptions"
                      :key="item"
                      :label="item"
                      :value="item"
                    />
                  </el-select>
                </el-form-item>

                <div class="config-inline-fields">
                  <el-form-item :label="$t('chat.appId')">
                    <el-input v-model.trim="appId" :placeholder="$t('chat.appIdPlaceholder')" clearable />
                  </el-form-item>

                  <el-form-item :label="$t('chat.apiKey')">
                    <el-input
                      v-model.trim="apiKey"
                      type="password"
                      show-password
                      :placeholder="$t('chat.apiKeyPlaceholder')"
                      clearable
                    />
                  </el-form-item>
                </div>
              </el-form>
            </section>

            <section class="config-card config-card--wide">
              <div class="config-title">
                <h3>{{ $t('chat.bizParamsTitle') }}</h3>
                <span>{{ $t('chat.bizParamsHint') }}</span>
              </div>

              <el-form label-position="top" class="compact-form">
                <div class="config-inline-fields">
                  <el-form-item :label="$t('chat.language')">
                    <el-input v-model.trim="promptParams.language" :placeholder="$t('chat.languagePlaceholder')" clearable />
                  </el-form-item>
                  <el-form-item :label="$t('chat.factoryName')">
                    <el-input v-model.trim="promptParams.factory_name" :placeholder="$t('chat.factoryNamePlaceholder')" clearable />
                  </el-form-item>
                  <el-form-item :label="$t('chat.assistantName')">
                    <el-input v-model.trim="promptParams.assistant_name" :placeholder="$t('chat.assistantNamePlaceholder')" clearable />
                  </el-form-item>
                </div>
              </el-form>
            </section>
          </div>
        </div>

        <footer class="config-panel__footer">
          <div class="config-actions">
            <el-button plain @click="resetSession">{{ $t('chat.resetSession') }}</el-button>
            <el-button plain @click="clearMessages">{{ $t('chat.clearConversation') }}</el-button>
          </div>
          <div class="config-footer__primary">
            <el-button @click="showConfigPanel = false">{{ $t('common.cancel') }}</el-button>
            <el-button type="primary" @click="showConfigPanel = false">{{ $t('common.submit') }}</el-button>
          </div>
        </footer>
      </section>
    </div>

    <div class="chat-shell-body">
      <main class="chat-stage">
        <section ref="messageScroller" class="message-stream">
          <div v-if="messages.length === 0" class="empty-state">
            <div class="empty-icon">
              <el-icon><Service /></el-icon>
            </div>
            <h3>{{ $t('chat.emptyTitle') }}</h3>
            <p>{{ $t('chat.emptyDesc') }}</p>

            <div class="empty-prompts">
              <button
                v-for="item in quickPrompts"
                :key="item"
                type="button"
                class="prompt-card"
                @click="applyPrompt(item)"
              >
                {{ item }}
              </button>
            </div>
          </div>

          <article
            v-for="message in messages"
            :key="message.id"
            :data-msg-id="message.id"
            class="message-row"
            :class="`message-row--${message.role}`"
          >
            <div class="message-avatar">
              <el-icon v-if="message.role === 'assistant'"><Service /></el-icon>
              <el-icon v-else><User /></el-icon>
            </div>

            <div class="message-box">
              <div class="message-meta">
                <span class="speaker">{{ message.role === 'assistant' ? $t('chat.assistantLabel') : $t('chat.userLabel') }}</span>
                <span class="timestamp">{{ message.createdAt }}</span>
              </div>

              <div v-if="message.role === 'assistant'" class="assistant-body">
                <div v-if="message.thoughts" class="thinking-panel" :class="{ 'thinking-panel--collapsed': message.thoughtsCollapsed }">
                  <div class="thinking-title">
                    <div class="thinking-title__main">
                      <span>{{ $t('chat.thoughtsTitle') }}</span>
                      <i v-if="message.loading && message.thoughts" class="stream-dot"></i>
                    </div>
                    <button type="button" class="thinking-toggle" @click="toggleThoughts(message)">
                      {{ message.thoughtsCollapsed ? $t('common.expand') : $t('common.collapse') }}
                    </button>
                  </div>
                  <div class="thinking-content">
                    <MarkdownViewer
                      :content="message.thoughts"
                      :max-lines="0"
                      mask-color="#eef7f5"
                    />
                  </div>
                </div>

                <div class="answer-panel">
                  <MarkdownViewer
                    :content="message.content || (message.loading ? $t('chat.generating') : $t('chat.emptyReply'))"
                    :max-lines="0"
                    mask-color="#ffffff"
                  />
                </div>

                <div v-if="message.content && !message.loading" class="message-actions">
                  <button type="button" class="action-copy" :title="$t('chat.copyAnswer')" @click="copyAnswer(message)">
                    <el-icon><CopyDocument /></el-icon>
                  </button>
                  <button type="button" class="action-copy" :title="$t('chat.copyPlainAnswer')" @click="copyPlainAnswer(message)">
                    <el-icon><DocumentCopy /></el-icon>
                  </button>
                </div>
              </div>

              <div v-else class="user-body">
                <p>{{ message.content }}</p>
              </div>

              <div v-if="message.attachments?.length" class="message-assets">
                <a
                  v-for="asset in message.attachments"
                  :key="asset.url"
                  class="asset-pill"
                  :href="asset.url"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <el-icon><Paperclip /></el-icon>
                  <span>{{ asset.originalFilename || asset.url }}</span>
                </a>
              </div>
            </div>
          </article>
        </section>

        <section class="composer-shell">
          <div class="asset-toolbar">
            <div class="asset-toolbar__group">
              <label class="action-chip">
                <input type="file" accept="image/*" multiple class="native-input" @change="handleImagePick" />
                <el-icon><PictureRounded /></el-icon>
                <span>{{ $t('chat.imageUploadTitle') }}</span>
              </label>

              <label class="action-chip action-chip--file">
                <input type="file" multiple class="native-input" @change="handleFilePick" />
                <el-icon><FolderOpened /></el-icon>
                <span>{{ $t('chat.fileUploadTitle') }}</span>
              </label>
            </div>

            <div class="asset-toolbar__meta">
              <span>{{ $t('chat.paramSummary', { model: modelId || $t('chat.consoleDefault') }) }}</span>
              <span>{{ $t('chat.sessionStatus') }}: {{ multiTurnEnabled ? (sessionId || $t('chat.notStarted')) : $t('chat.singleTurnMode') }}</span>
            </div>
          </div>

          <div v-if="imageFiles.length || docFiles.length" class="pending-assets">
            <div v-for="asset in imageFiles" :key="asset.uid" class="pending-card pending-card--image">
              <img :src="asset.preview" :alt="asset.name" />
              <div class="pending-card__footer">
                <span>{{ asset.name }}</span>
                <button type="button" @click="removeImage(asset.uid)">×</button>
              </div>
            </div>

            <div v-for="asset in docFiles" :key="asset.uid" class="pending-card pending-card--file">
              <div class="pending-file">
                <el-icon><Document /></el-icon>
                <span>{{ asset.name }}</span>
              </div>
              <button type="button" class="pending-file__remove" @click="removeFile(asset.uid)">
                {{ $t('chat.remove') }}
              </button>
            </div>
          </div>

          <div class="composer-input">
            <el-input
              v-model="prompt"
              type="textarea"
              resize="none"
              :rows="4"
              :placeholder="$t('chat.promptPlaceholder')"
              @keydown="handlePromptKeydown"
            />

            <div class="composer-actions">
              <div class="composer-hints">
                <span>{{ $t('chat.enterHint') }}</span>
              </div>

              <div class="composer-buttons">
                <el-button :disabled="sending" @click="prompt = ''">{{ $t('chat.clearInput') }}</el-button>
                <el-button type="primary" :loading="sending" @click="sendMessage">
                  {{ sending ? $t('chat.sending') : $t('chat.send') }}
                </el-button>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  </div>
</template>

<script setup name="HealthChat">
import MarkdownViewer from '@/components/MarkdownViewer/index.vue'
import { dashScopeCompletion, dashScopeCompletionStream, dashScopeUpload } from '@/api/health/dashscope'
import {
  Close,
  CopyDocument,
  Document,
  DocumentCopy,
  FolderOpened,
  Paperclip,
  PictureRounded,
  Setting,
  Service,
  User
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { computed, nextTick, onBeforeUnmount, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const prompt = ref('')
const streamEnabled = ref(true)
const multiTurnEnabled = ref(true)
const incrementalOutput = ref(true)
const enableThinking = ref(true)
const hasThoughts = ref(true)
const modelId = ref('qwen3.6-plus')
const appId = ref('')
const apiKey = ref('')
const sessionId = ref('')
const sending = ref(false)
const showConfigPanel = ref(false)
const messageScroller = ref(null)
const messages = ref([])
const imageFiles = ref([])
const docFiles = ref([])

const promptParams = ref({
  language: '中文',
  factory_name: '物土智能',
  assistant_name: '小乐助'
})

const modelOptions = [
  'qwen3.6-plus',
  'qwen-max',
  'qwen-plus',
  'qwen-turbo',
  'deepseek-r1',
  'deepseek-v3'
]

const quickPrompts = computed(() => ([
  '请根据这份体检结果总结主要风险点，并给出复查建议。',
  '请用门诊医生能直接转述给患者的语言，解释这份检查结果。',
  '请帮我生成一份适合老年人慢病随访的沟通提纲。',
  '请根据上传的影像或文件，整理重点异常与健康管理建议。'
]))

function handlePromptKeydown(event) {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault()
    if (!sending.value) {
      sendMessage()
    }
  }
}

function applyPrompt(text) {
  prompt.value = text
}

function toggleThoughts(message) {
  message.thoughtsCollapsed = !message.thoughtsCollapsed
  if (message.thoughtsCollapsed) {
    nextTick(() => {
      const el = document.querySelector(`[data-msg-id="${message.id}"] .thinking-title`)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    })
  }
}

function copyAnswer(message) {
  const text = message.content
  if (!text) return
  navigator.clipboard.writeText(text).then(() => {
    ElMessage.success(t('chat.copied'))
  }).catch(() => {
    ElMessage.error(t('chat.copyFailed'))
  })
}

function copyPlainAnswer(message) {
  const text = message.content
  if (!text) return
  navigator.clipboard.writeText(stripMarkdown(text)).then(() => {
    ElMessage.success(t('chat.copied'))
  }).catch(() => {
    ElMessage.error(t('chat.copyFailed'))
  })
}

function stripMarkdown(text) {
  return text
    .replace(/```[\s\S]*?```/g, block => block.replace(/```\w*\n?/g, '').replace(/```$/g, '').trim())
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[.*?\]\(.*?\)/g, '')
    .replace(/\[([^\]]+)\]\(.*?\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(\*|_)(.*?)\1/g, '$2')
    .replace(/~~(.*?)~~/g, '$1')
    .replace(/^>\s+/gm, '')
    .replace(/^[-*+]\s+/gm, '')
    .replace(/^\d+\.\s+/gm, '')
    .replace(/^---+$/gm, '')
    .replace(/\|/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function handleImagePick(event) {
  const files = Array.from(event.target.files || [])
  files.forEach(file => {
    imageFiles.value.push({
      uid: createUid(),
      file,
      name: file.name,
      preview: URL.createObjectURL(file)
    })
  })
  event.target.value = ''
}

function handleFilePick(event) {
  const files = Array.from(event.target.files || [])
  files.forEach(file => {
    docFiles.value.push({
      uid: createUid(),
      file,
      name: file.name
    })
  })
  event.target.value = ''
}

function removeImage(uid) {
  const current = imageFiles.value.find(item => item.uid === uid)
  if (current?.preview) {
    URL.revokeObjectURL(current.preview)
  }
  imageFiles.value = imageFiles.value.filter(item => item.uid !== uid)
}

function removeFile(uid) {
  docFiles.value = docFiles.value.filter(item => item.uid !== uid)
}

function clearMessages() {
  messages.value = []
}

function resetSession() {
  sessionId.value = ''
  if (multiTurnEnabled.value) {
    ElMessage.success(t('chat.sessionResetTip'))
  }
}

async function sendMessage() {
  const trimmedPrompt = prompt.value.trim()
  if (!trimmedPrompt) {
    ElMessage.warning(t('chat.promptRequired'))
    return
  }

  sending.value = true
  const currentPrompt = trimmedPrompt
  const attachments = [...imageFiles.value, ...docFiles.value].map(item => ({
    originalFilename: item.name,
    url: item.preview || item.name
  }))

  pushUserMessage(currentPrompt, attachments)
  prompt.value = ''

  try {
    const uploaded = await uploadPendingAssets()
    const requestBody = buildRequestBody(currentPrompt, uploaded)

    if (streamEnabled.value) {
      await sendStreamMessage(requestBody)
    } else {
      await sendNormalMessage(requestBody)
    }

    clearLocalAssets()
  } catch (error) {
    console.error(error)
    ElMessage.error(error?.message || t('chat.requestFailed'))
    markLatestAssistantError(error?.message || t('chat.requestFailed'))
  } finally {
    sending.value = false
    scrollToBottom()
  }
}

async function sendNormalMessage(requestBody) {
  const assistantMessage = reactive(createAssistantMessage())
  messages.value.push(assistantMessage)
  scrollToBottom()

  const response = await dashScopeCompletion(requestBody)
  if (response?.code && response.code !== 200) {
    throw new Error(response.msg || t('chat.requestFailed'))
  }

  const output = response?.output || response?.data?.output || {}
  const workflowMessage = response?.workflow_message || response?.data?.workflow_message
  assistantMessage.content = extractAnswerText(output, workflowMessage) || t('chat.emptyReply')
  assistantMessage.thoughts = extractThoughtsText(output, workflowMessage)
  assistantMessage.loading = false
  if (multiTurnEnabled.value && output.session_id) {
    sessionId.value = output.session_id
  }
}

async function sendStreamMessage(requestBody) {
  const assistantMessage = reactive(createAssistantMessage())
  messages.value.push(assistantMessage)
  scrollToBottom()

  await dashScopeCompletionStream(requestBody, {
    onMessage(payload) {
      if (payload === '[DONE]') {
        assistantMessage.loading = false
        return
      }

      const output = payload?.output || {}
      const workflowMessage = payload?.workflow_message || output?.workflow_message
      const nextText = extractAnswerText(output, workflowMessage, payload)
      const nextThoughts = extractThoughtsText(output, workflowMessage, payload)

      if (nextText) {
        assistantMessage.content = streamEnabled.value
          ? mergeStreamText(assistantMessage.content, nextText)
          : nextText
      }

      if (nextThoughts) {
        assistantMessage.thoughts = mergeStreamText(assistantMessage.thoughts, nextThoughts)
      }

      if (multiTurnEnabled.value && output.session_id) {
        sessionId.value = output.session_id
      }

      if (output.finish_reason) {
        assistantMessage.loading = false
      }

      scrollToBottom()
    },
    onError(payload) {
      assistantMessage.loading = false
      assistantMessage.content = payload?.msg || payload?.message || t('chat.requestFailed')
      assistantMessage.error = true
    },
    onDone() {
      assistantMessage.loading = false
      if (!assistantMessage.content) {
        assistantMessage.content = t('chat.emptyReply')
      }
    }
  })
}

async function uploadPendingAssets() {
  const images = imageFiles.value.map(item => item.file)
  const docs = docFiles.value.map(item => item.file)

  const imageUrls = images.length ? await dashScopeUpload(images) : { data: [] }
  const docUrls = docs.length ? await dashScopeUpload(docs) : { data: [] }

  return {
    imageList: normalizeUploadResponse(imageUrls),
    fileList: normalizeUploadResponse(docUrls)
  }
}

function normalizeUploadResponse(response) {
  const rawList = response?.data || []
  return rawList.map(item => item.url).filter(Boolean)
}

function extractDisplayText(value) {
  if (value === null || value === undefined) {
    return ''
  }

  if (typeof value === 'string') {
    return value
  }

  if (Array.isArray(value)) {
    return value
      .map(item => extractDisplayText(item))
      .filter(Boolean)
      .join('\n')
  }

  if (typeof value === 'object') {
    const preferredKeys = [
      'reasoningContent',
      'reasoning_content',
      'thought',
      'thoughts',
      'observation',
      'action_input_stream',
      'actionInputStream',
      'action_input',
      'actionInput',
      'action',
      'message',
      'delta',
      'content',
      'text'
    ]
    for (const key of preferredKeys) {
      const normalized = extractDisplayText(value[key])
      if (normalized) {
        return normalized
      }
    }

    try {
      return '```json\n' + JSON.stringify(value, null, 2) + '\n```'
    } catch (error) {
      return String(value)
    }
  }

  return String(value)
}

function extractAnswerText(output = {}, workflowMessage = null, payload = null) {
  const candidates = [
    output?.text,
    payload?.text,
    workflowMessage?.message?.content,
    output?.workflow_message?.message?.content,
    payload?.workflow_message?.message?.content
  ]

  for (const candidate of candidates) {
    const text = extractDisplayText(candidate)
    if (text && text !== 'Here') {
      return text
    }
  }

  // 某些工作流场景下 output.text 可能只是占位值，最后再兜底返回，避免误吞真实文本。
  return extractDisplayText(output?.text || payload?.text)
}

function extractThoughtsText(output = {}, workflowMessage = null, payload = null) {
  // DashScope 流式返回的 thoughts 是数组 [{thought, response, action_name, ...}]
  // 首条 chunk 的 thought/response 通常是 "Here" 占位符，后续 chunk 以 "'s ..." 开头，
  // 合并后才是完整的思考文本（如 "Here's a thinking process"）。
  const thoughtsArray = output?.thoughts || payload?.thoughts
  if (Array.isArray(thoughtsArray) && thoughtsArray.length > 0) {
    const combined = thoughtsArray
      .map(item => {
        if (typeof item === 'string') return item
        return item?.thought || item?.response || ''
      })
      .filter(Boolean)
      .join('')
    if (combined && combined !== 'Here') return combined
  }

  const candidates = [
    output?.reasoningContent,
    output?.reasoning_content,
    payload?.reasoningContent,
    payload?.reasoning_content,
    workflowMessage?.reasoningContent,
    workflowMessage?.reasoning_content
  ]

  for (const candidate of candidates) {
    const text = extractDisplayText(candidate)
    if (text && text !== 'Here') {
      return text
    }
  }

  return ''
}

function mergeStreamText(existing, incoming) {
  if (!incoming) {
    return existing || ''
  }
  if (!existing) {
    return incoming
  }
  if (incoming === existing) {
    return existing
  }
  if (incoming.startsWith(existing)) {
    return incoming
  }
  if (existing.startsWith(incoming)) {
    return existing
  }

  const maxOverlap = Math.min(existing.length, incoming.length)
  for (let size = maxOverlap; size > 0; size -= 1) {
    if (existing.slice(-size) === incoming.slice(0, size)) {
      return existing + incoming.slice(size)
    }
  }
  return existing + incoming
}

function buildRequestBody(currentPrompt, uploaded) {
  const input = {
    prompt: currentPrompt
  }

  if (multiTurnEnabled.value && sessionId.value) {
    input.session_id = sessionId.value
  }

  if (uploaded.imageList.length) {
    input.image_list = uploaded.imageList
  }

  if (uploaded.fileList.length) {
    input.file_list = uploaded.fileList
  }

  const userPromptParams = {}
  Object.entries(promptParams.value).forEach(([key, value]) => {
    if (value) {
      userPromptParams[key] = value
    }
  })

  if (Object.keys(userPromptParams).length) {
    input.biz_params = {
      user_prompt_params: userPromptParams
    }
  }

  const parameters = {}
  if (streamEnabled.value) {
    parameters.incremental_output = incrementalOutput.value
  }
  parameters.enable_thinking = enableThinking.value
  parameters.has_thoughts = hasThoughts.value
  if (modelId.value) {
    parameters.model_id = modelId.value
  }

  const body = {
    input,
    parameters
  }

  if (appId.value) {
    body.appId = appId.value
  }
  if (apiKey.value) {
    body.apiKey = apiKey.value
  }

  return body
}

function pushUserMessage(content, attachments = []) {
  messages.value.push({
    id: createUid(),
    role: 'user',
    content,
    thoughts: '',
    loading: false,
    error: false,
    attachments,
    createdAt: formatTime()
  })
  scrollToBottom()
}

function createAssistantMessage() {
  return {
    id: createUid(),
    role: 'assistant',
    content: '',
    thoughts: '',
    thoughtsCollapsed: false,
    loading: true,
    error: false,
    attachments: [],
    createdAt: formatTime()
  }
}

function markLatestAssistantError(message) {
  const latest = [...messages.value].reverse().find(item => item.role === 'assistant' && item.loading)
  if (latest) {
    latest.loading = false
    latest.error = true
    latest.content = message
    return
  }

  messages.value.push({
    ...createAssistantMessage(),
    loading: false,
    error: true,
    content: message
  })
}

function clearLocalAssets() {
  imageFiles.value.forEach(item => {
    if (item.preview) {
      URL.revokeObjectURL(item.preview)
    }
  })
  imageFiles.value = []
  docFiles.value = []
}

function scrollToBottom() {
  nextTick(() => {
    const target = messageScroller.value
    if (target) {
      target.scrollTop = target.scrollHeight
    }
  })
}

function createUid() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function formatTime() {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  })
}

onBeforeUnmount(() => {
  imageFiles.value.forEach(item => {
    if (item.preview) {
      URL.revokeObjectURL(item.preview)
    }
  })
})
</script>

<style scoped lang="scss">
.health-chat-page {
  position: relative;
  height: calc(100vh - 84px);
  padding: 14px 16px 0;
  overflow: hidden;
  background:
    radial-gradient(circle at top left, rgba(58, 168, 145, 0.16), transparent 28%),
    radial-gradient(circle at top right, rgba(76, 146, 219, 0.12), transparent 24%),
    linear-gradient(180deg, #f5fbf9 0%, #eef5f3 55%, #f8fbfb 100%);
}

.chat-shell-body {
  height: 100%;
  min-height: 0;
  overflow: hidden;
}

.chat-stage {
  min-height: 0;
  overflow: hidden;
}

.settings-fab {
  position: absolute;
  top: 16px;
  right: 18px;
  z-index: 8;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  border: 1px solid rgba(193, 220, 212, 0.96);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.8);
  color: #29514d;
  box-shadow: 0 12px 28px rgba(45, 90, 85, 0.08);
  backdrop-filter: blur(14px);
  cursor: pointer;
  transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
}

.settings-fab:hover {
  transform: translateY(-1px);
  border-color: #b7ddd2;
  box-shadow: 0 16px 30px rgba(45, 90, 85, 0.12);
}

.settings-fab span {
  font-size: 13px;
  font-weight: 600;
}

.config-modal {
  position: absolute;
  inset: 0;
  z-index: 20;
  display: grid;
  place-items: center;
  padding: 32px 20px 20px;
  background: rgba(238, 246, 243, 0.56);
  backdrop-filter: blur(10px);
}

.config-panel {
  width: min(760px, 100%);
  height: min(80vh, 760px);
  max-height: 80vh;
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  overflow: hidden;
  border-radius: 24px;
  background: linear-gradient(180deg, #f6fcfa, #eef5f3 52%, #f8fbfb);
  box-shadow: 0 28px 70px rgba(36, 79, 73, 0.18);
  border: 1px solid rgba(214, 232, 225, 0.92);
}

.config-panel__header,
.config-panel__footer {
  flex: none;
  padding: 18px 20px;
}

.config-panel__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  border-bottom: 1px solid rgba(215, 230, 225, 0.95);
  background: linear-gradient(180deg, rgba(246, 252, 250, 0.96), rgba(246, 252, 250, 0.82));
}

.config-panel__heading h3 {
  margin: 0;
  color: #163b39;
  font-size: 22px;
}

.config-panel__heading span {
  display: block;
  margin-top: 8px;
  max-width: 420px;
  color: #68807c;
  line-height: 1.7;
  font-size: 13px;
}

.config-panel__header-side {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.config-close {
  width: 40px;
  height: 40px;
  border: 0;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.9);
  color: #486965;
  cursor: pointer;
  box-shadow: 0 8px 18px rgba(52, 90, 84, 0.08);
}

.config-panel__body {
  min-height: 0;
  overflow: auto;
  padding: 16px 20px 8px;
}

.config-panel__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  border-top: 1px solid rgba(215, 230, 225, 0.95);
  background: linear-gradient(180deg, rgba(246, 252, 250, 0.18), rgba(246, 252, 250, 0.98));
}

.config-card {
  padding: 14px;
  border-radius: 18px;
  background: #ffffff;
  border: 1px solid #e0ece8;
}

.config-card--soft {
  background: linear-gradient(180deg, #f2fbf8, #ffffff);
}

.config-title {
  margin-bottom: 12px;
}

.config-title h3 {
  margin: 0 0 4px;
  color: #173a39;
  font-size: 15px;
}

.config-title span {
  color: #6d8380;
  font-size: 12px;
}

.toggle-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.toggle-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 12px;
  border-radius: 14px;
  background: #f8fbfa;
}

.toggle-row strong {
  color: #204241;
  font-size: 13px;
}

.toggle-row p {
  margin: 5px 0 0;
  color: #6f8682;
  line-height: 1.55;
  font-size: 12px;
}

.compact-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.config-shell {
  display: block;
}

.config-hero__eyebrow {
  margin: 0 0 8px;
  color: #2a8a72;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.config-hero h3 {
  margin: 0;
  color: #163b39;
  font-size: 22px;
}

.config-hero span {
  display: block;
  margin-top: 8px;
  max-width: 420px;
  color: #68807c;
  line-height: 1.7;
  font-size: 13px;
}

.config-session-card {
  min-width: 220px;
  padding: 14px 16px;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid #dcece7;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.55);
}

.config-session-card__label {
  display: inline-block;
  margin-bottom: 8px;
  color: #72908a;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.config-session-card strong {
  display: block;
  color: #1f4843;
  font-size: 15px;
}

.config-session-card p {
  margin: 10px 0 0;
  color: #6d8681;
  font-size: 12px;
}

.config-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
  gap: 14px;
  min-height: 0;
  overflow: auto;
  padding: 0 2px 8px 0;
  align-content: start;
}

.config-card--wide {
  grid-column: 1 / -1;
}

.config-inline-fields {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 12px;
}

.config-card--wide .config-inline-fields {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.config-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.config-footer {
  display: contents;
}

.config-footer__primary {
  display: flex;
  gap: 10px;
}

.chat-stage {
  display: grid;
  grid-template-rows: minmax(0, 1fr) auto;
  gap: 10px;
  height: 100%;
}

.composer-shell {
  flex: none;
  position: sticky;
  bottom: 0;
  z-index: 2;
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.82);
  border: 1px solid rgba(195, 218, 211, 0.72);
  box-shadow: 0 12px 28px rgba(45, 90, 85, 0.08);
  backdrop-filter: blur(14px);
}

.message-stream {
  min-height: 0;
  overflow: auto;
  padding: 4px 6px 16px 4px;
}

.empty-state {
  min-height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 32px;
  color: #59726e;
}

.empty-icon {
  width: 72px;
  height: 72px;
  display: grid;
  place-items: center;
  margin-bottom: 14px;
  border-radius: 24px;
  background: linear-gradient(135deg, #d8f4ec, #eef9f5);
  color: #21836d;
  font-size: 30px;
}

.empty-state h3 {
  margin: 0;
  color: #204241;
  font-size: 24px;
}

.empty-state p {
  max-width: 680px;
  margin: 10px 0 0;
  line-height: 1.8;
}

.empty-prompts {
  width: min(860px, 100%);
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-top: 24px;
}

.prompt-card {
  padding: 16px 18px;
  border: 0;
  border-radius: 18px;
  background: linear-gradient(135deg, #ffffff, #f1f8f6);
  color: #28514d;
  text-align: left;
  line-height: 1.7;
  cursor: pointer;
  box-shadow: 0 10px 24px rgba(49, 95, 89, 0.06);
  transition: transform 0.18s ease, box-shadow 0.18s ease;
}

.prompt-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 14px 28px rgba(49, 95, 89, 0.1);
}

.message-row {
  display: flex;
  gap: 14px;
  margin-bottom: 18px;
  padding: 0 8px;
}

.message-row--user {
  flex-direction: row-reverse;
}

.message-avatar {
  width: 42px;
  height: 42px;
  flex: 0 0 42px;
  display: grid;
  place-items: center;
  border-radius: 16px;
  background: linear-gradient(135deg, #d8f4ec, #eef9f5);
  color: #1e7f67;
  font-size: 20px;
}

.message-row--user .message-avatar {
  background: linear-gradient(135deg, #dbe9ff, #f0f6ff);
  color: #487bb8;
}

.message-box {
  width: min(860px, calc(100% - 56px));
  padding: 14px 16px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.86);
  border: 1px solid #deebe7;
  box-shadow: 0 10px 22px rgba(59, 101, 95, 0.06);
}

.message-row--user .message-box {
  margin-left: auto;
  background: linear-gradient(135deg, #4d94d0, #3779b7);
  border-color: transparent;
}

.message-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 10px;
}

.speaker {
  color: #204241;
  font-size: 13px;
  font-weight: 700;
}

.timestamp {
  color: #7d938e;
  font-size: 12px;
}

.message-row--user .speaker,
.message-row--user .timestamp,
.message-row--user .user-body p {
  color: #ffffff;
}

.assistant-body,
.user-body {
  min-width: 0;
}

.user-body p {
  margin: 0;
  white-space: pre-wrap;
  line-height: 1.8;
}

.thinking-panel {
  margin-bottom: 12px;
  padding: 12px 14px;
  border-radius: 16px;
  background: #eef7f5;
  border: 1px dashed #c0ddd4;
}

.thinking-panel--collapsed .thinking-content {
  max-height: 72px;
  overflow: hidden;
  position: relative;
}

.thinking-panel--collapsed .thinking-content::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 28px;
  background: linear-gradient(transparent, #eef7f5);
  pointer-events: none;
}

.thinking-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
  color: #1d6354;
  font-size: 12px;
  font-weight: 700;
  position: sticky;
  top: 0;
  z-index: 1;
  background: #eef7f5;
  padding: 2px 0;
}

.thinking-title__main {
  display: flex;
  align-items: center;
  gap: 8px;
}

.thinking-toggle {
  border: 0;
  padding: 0;
  background: transparent;
  color: #5a8f85;
  font-size: 12px;
  cursor: pointer;
}

.stream-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #28a37c;
  animation: pulse 1.2s infinite ease-in-out;
}

.answer-panel {
  min-width: 0;
}

.message-actions {
  display: flex;
  justify-content: flex-end;
  gap: 4px;
  margin-top: 8px;
}

.action-copy {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: #8fa8a4;
  cursor: pointer;
  transition: color 0.18s ease, background 0.18s ease;
}

.action-copy:hover {
  background: #eef7f5;
  color: #2a8a72;
}

.answer-panel :deep(.markdown-content),
.thinking-panel :deep(.markdown-content) {
  color: #244847;
}

.answer-panel :deep(.markdown-content pre),
.thinking-panel :deep(.markdown-content pre) {
  background: #edf6f3;
}

.message-assets {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}

.asset-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 10px;
  max-width: 100%;
  border-radius: 999px;
  background: rgba(242, 248, 246, 0.96);
  color: #315d59;
  font-size: 12px;
}

.message-row--user .asset-pill {
  background: rgba(255, 255, 255, 0.18);
  color: #ffffff;
}

.asset-pill span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.composer-shell {
  padding: 14px;
}

.asset-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}

.asset-toolbar__group {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.action-chip {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  border-radius: 999px;
  background: linear-gradient(135deg, #edf8f4, #ffffff);
  border: 1px solid #d6e7e1;
  color: #2c5a54;
  cursor: pointer;
}

.action-chip--file {
  background: linear-gradient(135deg, #eef5ff, #ffffff);
  color: #31577f;
}

.native-input {
  position: absolute;
  inset: 0;
  opacity: 0;
  cursor: pointer;
}

.asset-toolbar__meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
  text-align: right;
  color: #708783;
  font-size: 12px;
}

.pending-assets {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 12px;
}

.pending-card {
  overflow: hidden;
  border-radius: 16px;
  background: #f8fbfa;
  border: 1px solid #dce9e4;
}

.pending-card--image {
  width: 128px;
}

.pending-card--image img {
  width: 100%;
  height: 92px;
  object-fit: cover;
  display: block;
}

.pending-card__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding: 8px 10px;
}

.pending-card__footer span {
  flex: 1;
  min-width: 0;
  color: #345755;
  font-size: 12px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pending-card__footer button,
.pending-file__remove {
  border: 0;
  background: transparent;
  color: #ce5a5a;
  cursor: pointer;
}

.pending-card--file {
  min-width: 220px;
  padding: 10px 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.pending-file {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  color: #35506f;
}

.pending-file span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.composer-input {
  margin-top: 12px;
}

.composer-input :deep(.el-textarea__inner) {
  min-height: 118px !important;
  padding: 16px 18px;
  border-radius: 18px;
  background: #fcfefd;
}

.composer-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  margin-top: 12px;
}

.composer-hints {
  color: #738985;
  font-size: 12px;
}

.composer-buttons {
  display: flex;
  gap: 10px;
}

@keyframes pulse {
  0%,
  100% {
    transform: scale(0.85);
    opacity: 0.55;
  }
  50% {
    transform: scale(1);
    opacity: 1;
  }
}

@media (max-width: 900px) {
  .health-chat-page {
    height: calc(100vh - 84px);
    padding: 10px;
  }

  .settings-fab {
    top: 12px;
    right: 12px;
    padding: 9px 12px;
  }

  .composer-actions,
  .asset-toolbar {
    flex-direction: column;
    align-items: stretch;
  }

  :deep(.config-dialog .el-dialog) {
    width: calc(100vw - 20px) !important;
    margin: 0 auto;
  }

  .config-modal {
    padding: 10px;
  }

  .config-panel {
    width: 100%;
    height: 80vh;
  }

  .config-panel__header,
  .config-panel__footer {
    flex-direction: column;
  }

  .config-panel__header-side {
    width: 100%;
    justify-content: space-between;
  }

  .config-session-card,
  .config-grid,
  .config-inline-fields,
  .config-card--wide .config-inline-fields {
    min-width: 0;
    grid-template-columns: 1fr;
  }

  .composer-buttons {
    width: 100%;
  }

  .config-footer__primary,
  .config-actions {
    width: 100%;
  }

  .config-footer__primary :deep(.el-button),
  .config-actions :deep(.el-button),
  .composer-buttons :deep(.el-button) {
    flex: 1;
  }

  .empty-prompts {
    grid-template-columns: 1fr;
  }

  .message-box {
    width: 100%;
  }
}
</style>

<template>
  <Teleport to="body">
  <div class="ai-float">
    <!-- 悬浮触发按钮 -->
    <button v-if="!visible && !routeDisabled" type="button" class="ai-float__trigger" @click="visible = true">
      <el-icon :size="24"><ChatDotRound /></el-icon>
    </button>

    <!-- 聊天窗口 -->
    <div
      v-show="visible"
      class="ai-float__window"
      :class="{ 'ai-float__window--maximized': maximized, 'ai-float__window--dragging': isDragging }"
      :style="windowStyle"
    >
      <!-- 上下文数据提示横幅 -->
      <div v-if="showContextHint && contextStore.currentContext && !effectiveDisabled" 
           class="ai-float__context-hint"
           :class="{ 'ai-float__context-hint--warning': contextHintMode === 'switch' }">
        <div class="context-hint__content">
          <el-icon><InfoFilled /></el-icon>
          <span v-if="contextHintMode === 'import'">
            {{ $t('chat.contextHintImport', { resident: contextStore.currentContext.residentName, type: contextStore.currentContext.typeName }) }}
          </span>
          <span v-else>
            {{ $t('chat.contextHintSwitch', { resident: contextStore.currentContext.residentName }) }}
          </span>
        </div>
        <div class="context-hint__actions">
          <template v-if="contextHintMode === 'import'">
            <el-button size="small" type="primary" link @click="importHealthData">{{ $t('chat.importContext') }}</el-button>
          </template>
          <template v-else>
            <el-button size="small" type="warning" link @click="switchResidentAndImport">{{ $t('chat.switchAndImport') }}</el-button>
          </template>
          <el-button size="small" link @click="dismissContextHint">{{ $t('chat.dismissContext') }}</el-button>
        </div>
      </div>

      <!-- 标题栏 -->
      <div class="ai-float__header" @mousedown="onDragStart">
        <div class="ai-float__header-left">
          <el-icon><ChatDotRound /></el-icon>
          <span>{{ $t('chat.assistantLabel') }}</span>
          <span v-if="residentChip" class="ai-float__target">@{{ residentChip.name }}</span>
        </div>
        <div class="ai-float__header-right">
          <button type="button" class="ai-float__header-action" @click.stop="resetChatSession">{{ $t('chat.newChat') }}</button>
          <button type="button" class="ai-float__header-btn" @click.stop="toggleMaximize">
            <el-icon><FullScreen /></el-icon>
          </button>
          <button type="button" class="ai-float__header-btn" @click.stop="visible = false">
            <el-icon><Close /></el-icon>
          </button>
        </div>
      </div>

      <!-- 共享聊天面板 -->
      <AIChatPanel
        ref="chatPanelRef"
        mode="floating"
        :messages="chat.messages.value"
        :sending="chat.sending.value"
        :image-files="chat.imageFiles.value"
        :doc-files="chat.docFiles.value"
        :quick-prompts="floatingQuickPrompts"
        :show-refresh-prompts="true"
        :show-resident="true"
        :resident-chip="residentChip"
        :show-search-dropdown="showSearchDropdown"
        :search-results="searchResults"
        :search-loading="searchLoading"
        :active-search-index="activeSearchIndex"
        :scope-latest="scopeLatest"
        :scope-trend="scopeTrend"
        :scope-types="scopeTypes"
        :checkup-type-options="checkupTypeOptions"
        :quota-info="chat.quotaInfo.value"

        :status-dot="chat.multiTurnEnabled.value && chat.sessionId.value ? 'active' : 'idle'"
        :has-context-messages="hasContextMessages"
        :injected-context-keys="injectedContextKeys"
        @send="handleSend"
        @stop="chat.stopChat"
        @apply-prompt="applyPrompt"
        @copy="handleCopy"
        @toggle-thoughts="chat.toggleThoughts"

        @config-reset-session="resetChatSession"
        @config-clear-messages="resetChatSession"
        @select-resident="selectResident"
        @search-item-hover="activeSearchIndex = $event"
        @editable-input="onEditableInput"
        @editable-keydown="onEditableKeydown"
        @editable-paste="onEditablePaste"
        @editable-blur="onEditableBlur"
        @image-pick="chat.handleImagePick"
        @file-pick="chat.handleFilePick"
        @remove-image="chat.removeImage"
        @remove-file="chat.removeFile"
        @clear-input="clearInput"
        @refresh-prompts="refreshFloatingQuickPrompts"
        @remove-context="removeImportedContext"
        @update:scopeLatest="scopeLatest = $event"
        @update:scopeTrend="scopeTrend = $event"
        @update:scopeTypes="scopeTypes = $event"
      />
    </div>
  </div>
  </Teleport>
</template>

<script setup name="AIFloatingWindow">
import AIChatPanel from '@/components/AIChatPanel.vue'
import { useChat } from '@/composables/useChat'
import { searchResident, getResidentContext } from '@/api/health/resident'
import { ChatDotRound, Close, FullScreen, InfoFilled } from '@element-plus/icons-vue'
import { nextTick, onMounted, onBeforeUnmount, ref, watch, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import useChatContextStore from '@/store/modules/chatContext'
import {
  diseaseTypeList,
  diseasesList,
  drugAllergyList,
  eatingHabitList,
  eduList,
  exposureList,
  geneticHistoryList,
  healthNeedList,
  itemAllergyList,
  jobList,
  livingHabitList,
  medicationHistoryList,
  populationClassificationList,
  sportFrequencyList,
  sportTimePerSessionList,
  sportTypeList,
  surgeriesList,
  symptomsList,
  tagList,
  timesList
} from '@/views/health/archive/info/string/info_string'

const props = defineProps({
  disabled: { type: Boolean, default: false }
})

const { t } = useI18n()
const chat = useChat()
const contextStore = useChatContextStore()
const routeDisabled = computed(() => props.disabled)
const effectiveDisabled = computed(() => routeDisabled.value)

const AI_SUGGESTION_FIELD = '\u0041\u0049\u5efa\u8bae'
const showContextHint = ref(false)
// Current hint mode: import for normal context, switch for resident changes.
const contextHintMode = ref('import')
// 记录用户已忽略的上下文（仅在当前页面生效，切页后重置）
const dismissedContextKey = ref(null)
// 多轮会话中，记录已经注入过的上下文，避免每一轮重复喂同一批数据
const injectedContextKeys = ref(new Set())
const lastInjectedResidentContextSignature = ref('')

// 是否在聊天记录中已有 context 消息
const hasContextMessages = computed(() => {
  return chat.messages.value.some(m => m.role === 'context')
})

// 获取聊天记录中所有 context 消息
function getAllContextMessages() {
  return chat.messages.value.filter(m => m.role === 'context')
}

// 获取聊天记录中最近一条 context 消息
function getLatestContextMessage() {
  for (let i = chat.messages.value.length - 1; i >= 0; i--) {
    if (chat.messages.value[i].role === 'context') {
      return chat.messages.value[i]
    }
  }
  return null
}

// 生成上下文唯一标识 key
function contextKey(ctx) {
  if (!ctx) return null
  return `${ctx.type}|${ctx.residentId}|${ctx.checkTime}`
}

function contextDataKey(ctx) {
  return contextKey(ctx)
}

function getPendingContextMessages(allCtxMsgs) {
  if (!chat.multiTurnEnabled.value || !chat.sessionId.value) {
    return allCtxMsgs
  }
  return allCtxMsgs.filter(ctx => !injectedContextKeys.value.has(contextDataKey(ctx)))
}

function buildResidentContextSignature(scope) {
  const existingCtx = getLatestContextMessage()
  return JSON.stringify({
    residentId: residentChip.value?.id || existingCtx?.residentId || null,
    scope
  })
}

function shouldInjectResidentContext(signature) {
  if (!signature) return false
  if (!chat.multiTurnEnabled.value) return true
  if (!chat.sessionId.value) return true
  return lastInjectedResidentContextSignature.value !== signature
}

function clearInjectedContextState() {
  injectedContextKeys.value = new Set()
  lastInjectedResidentContextSignature.value = ''
}

function resetChatSession() {
  chat.stopChat()
  chat.clearMessages()
  chat.resetSession()
  clearInjectedContextState()
  residentChip.value = null
}

function removeImportedContext(message) {
  if (!message || message.role !== 'context') return

  const removedKey = contextDataKey(message)
  chat.messages.value = chat.messages.value.filter(item => item.id !== message.id)
  chatPanelRef.value?.deleteExpandedContext?.(message.id)

  if (removedKey) {
    const nextKeys = new Set(injectedContextKeys.value)
    nextKeys.delete(removedKey)
    injectedContextKeys.value = nextKeys
  }

  if (!hasContextMessages.value) {
    dismissedContextKey.value = null
  }
}

// ==================== 窗口状态 ====================
const visible = ref(false)
const maximized = ref(false)
const chatPanelRef = ref(null)
const floatingQuickPrompts = ref([])

function refreshFloatingQuickPrompts() {
  const source = [...chat.quickPrompts.value]
  const count = Math.min(source.length, maximized.value ? 12 : 3)
  for (let i = source.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[source[i], source[j]] = [source[j], source[i]]
  }
  floatingQuickPrompts.value = source.slice(0, count)
}

function toggleMaximize() {
  const toMaximized = !maximized.value
  maximized.value = toMaximized
  refreshFloatingQuickPrompts()
  if (toMaximized) {
    // 最大化前保存当前位置
    preMaximizeWindowX = windowX.value
    nextTick(() => {
      if (windowX.value !== null) {
        windowX.value = clampWindowX(windowX.value)
      }
    })
  } else {
    // 缩小时恢复最大化前的位置
    nextTick(() => {
      windowX.value = preMaximizeWindowX
      preMaximizeWindowX = null
    })
  }
}

// ==================== 左右拖拽 ====================
const windowX = ref(null) // null = 使用 CSS 默认定位（right: 14px）
const isDragging = ref(false)
let dragStartMouseX = 0
let dragStartWindowX = 0
let preMaximizeWindowX = null

const windowStyle = computed(() => {
  if (windowX.value === null) return {}
  return { left: `${windowX.value}px`, right: 'auto' }
})

function clampWindowX(x) {
  const vw = window.innerWidth
  const w = maximized.value ? Math.round(vw * 0.8) : 400
  return Math.max(0, Math.min(x, vw - w))
}

function onDragStart(e) {
  // 点击标题栏按钮时不触发拖拽
  if (e.target.closest('.ai-float__header-btn')) return
  if (e.button !== 0) return
  isDragging.value = true
  // 首次拖拽时，从当前渲染位置初始化
  if (windowX.value === null) {
    const windowEl = document.querySelector('.ai-float__window')
    if (windowEl) {
      windowX.value = windowEl.getBoundingClientRect().left
    }
  }
  dragStartMouseX = e.clientX
  dragStartWindowX = windowX.value
  document.addEventListener('mousemove', onDragMove)
  document.addEventListener('mouseup', onDragStop)
  document.body.style.userSelect = 'none'
  e.preventDefault()
}

function onDragMove(e) {
  if (!isDragging.value) return
  const deltaX = e.clientX - dragStartMouseX
  windowX.value = clampWindowX(dragStartWindowX + deltaX)
}

function onDragStop() {
  isDragging.value = false
  document.removeEventListener('mousemove', onDragMove)
  document.removeEventListener('mouseup', onDragStop)
  document.body.style.userSelect = ''
}

// 决定是否显示提示以及显示什么模式
function evaluateContextHint() {
  const current = contextStore.currentContext
  if (!current) {
    showContextHint.value = false
    return
  }

  const currentKey = contextKey(current)
  
  // 如果本次页面浏览中用户已忽略，不再提示
  if (dismissedContextKey.value === currentKey) {
    showContextHint.value = false
    return
  }

  // 如果完全相同的数据已经导入过，不再提示
  const alreadyImported = getAllContextMessages().some(m => contextKey(m) === currentKey)
  if (alreadyImported) {
    showContextHint.value = false
    return
  }

  // 检查是否存在不同居民的数据 → 切换居民模式
  const existingCtx = getLatestContextMessage()
  if (existingCtx && existingCtx.residentId !== current.residentId) {
    contextHintMode.value = 'switch'
    showContextHint.value = true
    return
  }

  // 普通导入模式
  contextHintMode.value = 'import'
  showContextHint.value = true
}

watch(visible, (nextVisible) => {
  if (nextVisible) {
    refreshFloatingQuickPrompts()
    evaluateContextHint()
  } else {
    showContextHint.value = false
  }
}, { immediate: true })

watch(effectiveDisabled, (nextDisabled) => {
  if (nextDisabled) {
    visible.value = false
  }
})

// 监听 currentContext 变化（切页时），重置忽略状态并重新评估
watch(() => contextStore.currentContext, (newCtx, oldCtx) => {
  // 页面切换时重置忽略状态
  if (contextKey(newCtx) !== contextKey(oldCtx)) {
    dismissedContextKey.value = null
  }
  if (!visible.value || !newCtx) return
  evaluateContextHint()
}, { deep: true })

function importHealthData() {
  const ctx = contextStore.currentContext
  if (!ctx) return
  doImport(ctx)
}

// 切换居民：清空全部聊天记录 + 重置会话 + 导入新数据
function switchResidentAndImport() {
  const ctx = contextStore.currentContext
  if (!ctx) return
  
  // 清空全部聊天记录
  chat.clearMessages()
  // 重置 AI 会话
  chat.resetSession()
  // 清空已注入上下文记录，避免新居民沿用旧会话状态
  clearInjectedContextState()
  // 切换居民
  residentChip.value = { id: ctx.residentId, name: ctx.residentName }
  
  doImport(ctx)
}

function doImport(ctx) {
  // 插入一条 context 类型的消息到聊天记录
  chat.messages.value.push({
    id: chat.createUid(),
    role: 'context',
    content: '',
    type: ctx.type,
    typeName: ctx.typeName,
    residentId: ctx.residentId,
    residentName: ctx.residentName,
    checkTime: ctx.checkTime,
    data: ctx.data,
    createdAt: formatImportDateTime()
  })
  
  showContextHint.value = false
  dismissedContextKey.value = null
  
  // 性能优化：关闭全局范围的数据拉取
  scopeLatest.value = false
  scopeTrend.value = false
  scopeTypes.value = []
  
  // 导入数据后，顶部目标居民始终与当前导入数据保持一致
  residentChip.value = {
    id: ctx.residentId,
    name: ctx.residentName
  }
  
  chat.scrollToBottom()
}

function dismissContextHint() {
  showContextHint.value = false
  const current = contextStore.currentContext
  dismissedContextKey.value = contextKey(current)
}

function formatImportDateTime() {
  const date = new Date()
  const pad = value => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

// ==================== 快捷提问 ====================
function applyPrompt(text) {
  const el = chatPanelRef.value?.editableRef
  if (el) {
    el.textContent = text
    el.focus()
  }
}

// ==================== @居民搜索 ====================
const residentChip = ref(null)
const showSearchDropdown = ref(false)
const searchResults = ref([])
const searchLoading = ref(false)
const activeSearchIndex = ref(-1)
let searchTimer = null

const scopeLatest = ref(true)
const scopeTrend = ref(false)
const scopeTypes = ref([])

const checkupTypeOptions = computed(() => [
  { label: t('route.bp'), value: 'BP' },
  { label: t('route.bs'), value: 'BG' },
  { label: t('route.bf'), value: 'BF' },
  { label: t('route.ua'), value: 'UA' },
  { label: t('route.ecg'), value: 'ECG' },
  { label: t('route.lung'), value: 'LUNG' },
  { label: t('route.zytzbs'), value: 'ZYTZBS' },
  { label: t('route.spo'), value: 'BO' },
  { label: t('route.temperature'), value: 'AH' },
  { label: t('route.urine'), value: 'UE' },
  { label: t('route.hemoglobin'), value: 'XHDB' },
  { label: t('route.cho'), value: 'CHO' },
  { label: t('route.vision'), value: 'VISION' },
  { label: t('route.whr'), value: 'WAIST' },
  { label: t('route.rtcf'), value: 'RTCF' },
  { label: t('route.scl90'), value: 'SCL90' }
])

function onEditableInput() {
  const el = chatPanelRef.value?.editableRef
  if (!el) return
  // 已有居民 chip 时不再触发 @ 搜索
  if (el.querySelector('.resident-chip')) {
    showSearchDropdown.value = false
    activeSearchIndex.value = -1
    return
  }
  const text = el.textContent || ''
  const atMatch = text.match(/@(\S{0,20})$/)
  if (atMatch) {
    const keyword = atMatch[1]
    if (keyword.length >= 1) {
      triggerSearch(keyword)
    } else {
      showSearchDropdown.value = false
      activeSearchIndex.value = -1
    }
  } else {
    showSearchDropdown.value = false
    activeSearchIndex.value = -1
  }
}

function onEditablePaste(e) {
  const text = e.clipboardData?.getData('text/plain') || ''
  if (!text) return
  e.preventDefault()
  insertPlainTextAtCursor(normalizePastedText(text))
  nextTick(onEditableInput)
}

function insertPlainTextAtCursor(text) {
  const el = chatPanelRef.value?.editableRef
  if (!el) return

  const selection = window.getSelection()
  if (!selection || selection.rangeCount === 0 || !el.contains(selection.anchorNode)) {
    el.appendChild(document.createTextNode(text))
    el.focus()
    return
  }

  const range = selection.getRangeAt(0)
  range.deleteContents()
  const textNode = document.createTextNode(text)
  range.insertNode(textNode)
  range.setStartAfter(textNode)
  range.collapse(true)
  selection.removeAllRanges()
  selection.addRange(range)
}

function triggerSearch(keyword) {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(async () => {
    searchLoading.value = true
    showSearchDropdown.value = true
    try {
      const res = await searchResident(keyword)
      searchResults.value = res?.rows || res?.data?.rows || res?.data || []
      activeSearchIndex.value = searchResults.value.length > 0 ? 0 : -1
    } catch {
      searchResults.value = []
      activeSearchIndex.value = -1
    } finally {
      searchLoading.value = false
    }
  }, 300)
}

function selectResident(item) {
  if (!item) return
  residentChip.value = {
    id: item.id,
    name: item.name,
    gender: item.gender,
    age: item.age,
    idCardSuffix: item.idCardSuffix
  }
  showSearchDropdown.value = false
  activeSearchIndex.value = -1
  const el = chatPanelRef.value?.editableRef
  if (el) {
    const text = el.textContent || ''
    const cleaned = text.replace(/@\S{0,20}$/, '').trim()
    el.textContent = cleaned
    const chip = document.createElement('span')
    chip.className = 'resident-chip'
    chip.contentEditable = 'false'
    chip.dataset.residentId = item.id
    chip.textContent = `@${item.name}`
    el.appendChild(chip)
    const range = document.createRange()
    range.setStartAfter(chip)
    range.collapse(true)
    const sel = window.getSelection()
    sel.removeAllRanges()
    sel.addRange(range)
  }
}

function onEditableKeydown(e) {
  if (showSearchDropdown.value && searchResults.value.length > 0) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      activeSearchIndex.value = (activeSearchIndex.value + 1) % searchResults.value.length
      return
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      activeSearchIndex.value = (activeSearchIndex.value - 1 + searchResults.value.length) % searchResults.value.length
      return
    }
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      const selected = searchResults.value[activeSearchIndex.value] || searchResults.value[0]
      selectResident(selected)
      return
    }
    if (e.key === 'Escape') {
      e.preventDefault()
      showSearchDropdown.value = false
      activeSearchIndex.value = -1
      return
    }
  }

  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    if (!chat.sending.value) {
      handleSend()
    }
  }
  if (e.key === 'Backspace') {
    const el = chatPanelRef.value?.editableRef
    if (!el) return
    const sel = window.getSelection()
    if (sel.rangeCount === 0) return
    const range = sel.getRangeAt(0)
    if (!range.collapsed) return
    const node = range.startContainer
    const offset = range.startOffset

    function removeChipIfFound(chipEl) {
      if (chipEl && chipEl.classList?.contains('resident-chip')) {
        residentChip.value = null
        chipEl.remove()
        e.preventDefault()
        return true
      }
      return false
    }

    // 光标在 chip 元素内部
    if (node.nodeType === 1) {
      const prev = node.childNodes[offset - 1]
      if (removeChipIfFound(prev)) return
    }
    // 光标在文本节点开头，检查前一个兄弟
    if (node.nodeType === 3 && offset === 0) {
      if (removeChipIfFound(node.previousSibling)) return
    }
    // 光标在可编辑 div 开头，检查第一个子元素
    if (node === el && offset > 0) {
      const prev = node.childNodes[offset - 1]
      if (removeChipIfFound(prev)) return
    }
  }
}

function onEditableBlur() {
  setTimeout(() => { showSearchDropdown.value = false }, 200)
}

function extractEditableText() {
  const el = chatPanelRef.value?.editableRef
  if (!el) return ''
  return normalizeEditableText(extractTextFromEditableNode(el))
}

function extractTextFromEditableNode(node) {
  if (!node) return ''
  if (node.nodeType === Node.TEXT_NODE) {
    return node.textContent || ''
  }
  if (node.nodeType !== Node.ELEMENT_NODE && node.nodeType !== Node.DOCUMENT_FRAGMENT_NODE) {
    return ''
  }
  if (node.nodeName === 'BR') {
    return '\n'
  }
  if (node.classList?.contains('resident-chip')) {
    return node.textContent || ''
  }

  let text = ''
  node.childNodes.forEach(child => {
    text += extractTextFromEditableNode(child)
  })
  if (['DIV', 'P'].includes(node.nodeName) && text && !text.endsWith('\n')) {
    text += '\n'
  }
  return text
}

function normalizeEditableText(text) {
  return String(text || '')
    .replace(/\u00a0/g, ' ')
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function normalizePastedText(text) {
  return String(text || '')
    .replace(/\u00a0/g, ' ')
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
}

function clearInput() {
  const el = chatPanelRef.value?.editableRef
  if (el) el.textContent = ''
}

// ==================== 发送 ====================
async function handleSend() {
  const content = extractEditableText()
  
  let displayContent = content
  // 如果输入为空但有已导入的数据，使用通用提问
  if (!displayContent && hasContextMessages.value) {
    displayContent = t('chat.defaultAnalyzeImportedData')
  }
  
  if (!displayContent) return

  const attachments = [...chat.imageFiles.value, ...chat.docFiles.value].map(item => ({
    originalFilename: item.name,
    url: item.preview || item.name
  }))

  let aiPrompt = displayContent
  const scope = {
    latest: scopeLatest.value,
    trend: scopeTrend.value,
    types: scopeTypes.value
  }
  const allCtxMsgs = getAllContextMessages()
  const pendingCtxMsgs = getPendingContextMessages(allCtxMsgs)
  const residentContextSignature = buildResidentContextSignature(scope)
  const injectResidentContext = shouldInjectResidentContext(residentContextSignature)
  const injectImportedContext = pendingCtxMsgs.length > 0

  // 构建居民健康上下文并注入 prompt。多轮会话里同一居民档案只注入一次。
  if (residentChip.value && injectResidentContext) {
    try {
      const ctxRes = await getResidentContext(residentChip.value.id, scope)
      const healthData = ctxRes?.data || ctxRes
      if (healthData) {
        // 从详情页直接导入时可能缺少性别和年龄，在这里补全以供打印/显示使用
        if (residentChip.value.gender === undefined || residentChip.value.age === undefined) {
          residentChip.value = {
            ...residentChip.value,
            gender: healthData.gender,
            age: healthData.age
          }
        }
        const ctxText = formatHealthContext(residentChip.value.name, healthData, scope)
        aiPrompt = ctxText + '\n\n' + t('chat.promptUserQuestion', { question: displayContent })
      }
    } catch (e) {
      console.error('Failed to fetch resident health data', e)
    }
  }

  // 从聊天记录中提取尚未注入的健康数据，避免新导入时把旧数据重复喂给多轮会话
  if (injectImportedContext) {
    const sections = pendingCtxMsgs.map(ctx => {
      const dataText = formatContextDataItems(ctx.data)
      return `【${ctx.typeName}】(${ctx.checkTime})${dataText ? ` ${dataText}` : ''}`
    })
    const hiddenPrompt = `\n\n${t('chat.promptNewImportedContextTitle')}\n${t('chat.promptResident', { resident: pendingCtxMsgs[0].residentName })}\n${sections.join('\n')}\n${t('chat.promptNewImportedInstruction')}`
    aiPrompt += hiddenPrompt
  }

  const resident = residentChip.value ? { ...residentChip.value } : null
  const extraBody = {}
  if (aiPrompt !== displayContent) extraBody.aiPrompt = aiPrompt
  if (resident) extraBody.resident = resident
  clearInput()
  const sentSuccessfully = await chat.sendMessage(displayContent, attachments, extraBody)
  if (sentSuccessfully && chat.multiTurnEnabled.value && chat.sessionId.value) {
    if (injectResidentContext) {
      lastInjectedResidentContextSignature.value = residentContextSignature
    }
    if (injectImportedContext) {
      const nextKeys = new Set(injectedContextKeys.value)
      pendingCtxMsgs.forEach(ctx => nextKeys.add(contextDataKey(ctx)))
      injectedContextKeys.value = nextKeys
    }
  }
}

function formatHealthContext(name, data, scope) {
  const lines = [t('chat.promptResidentContextIntro', { resident: name })]

  // 基本信息
  const basicLines = []
  pushPlainField(basicLines, t('chat.promptGender'), data.gender)
  if (data.age) {
    basicLines.push(`${t('user.age')}：${data.age}岁 (Age: ${data.age})`)
  }
  pushSection(lines, t('chat.promptBasicInfo'), basicLines)

  // 基础档案
  if (data.basicInfo) {
    const b = data.basicInfo
    const baseArchiveLines = []
    pushPlainField(baseArchiveLines, t('chat.promptHeight'), b.height, 'cm')
    pushPlainField(baseArchiveLines, t('chat.promptWeight'), b.weight, 'kg')
    pushPlainField(baseArchiveLines, t('chat.promptWaist'), b.waist, 'cm')
    pushMappedField(baseArchiveLines, t('chat.promptBloodType'), b.bloodType, bloodTypeOptions)
    pushMappedField(baseArchiveLines, t('views.rhType'), b.rhType, rhTypeOptions)
    pushMappedField(baseArchiveLines, t('user.populationClassification.populationClassification'), b.groupName, populationClassificationList)
    pushMappedField(baseArchiveLines, t('user.jobs.job'), b.job, jobList)
    pushMappedField(baseArchiveLines, t('user.edu.edu'), b.education, eduList)
    pushMappedField(baseArchiveLines, t('user.diseaseType.diseaseType'), b.diseaseTypes, diseaseTypeList)
    pushMappedField(baseArchiveLines, t('user.livingHabits.livingHabits'), b.habits, livingHabitList)
    pushMappedField(baseArchiveLines, t('user.healthNeeds.healthNeeds'), b.healthNeeds, healthNeedList)
    pushMappedField(baseArchiveLines, t('user.tags.tag'), b.tags, tagList)
    pushPlainField(baseArchiveLines, t('views.address'), b.address)
    pushSection(lines, t('chat.promptBaseArchive'), baseArchiveLines)
  }

  // 健康详情（病史、用药、生活方式等）
  if (data.healthDetail) {
    const d = data.healthDetail
    const healthDetailLines = []
    pushMappedField(healthDetailLines, t('chat.promptSymptoms'), d.symptoms, symptomsList)
    pushMappedField(healthDetailLines, t('user.medicationHistory.medicationHistory'), d.medicationHistory, medicationHistoryList)
    pushMappedField(healthDetailLines, t('user.drugAllergy.drugAllergy'), d.drugAllergy, drugAllergyList)
    pushMappedField(healthDetailLines, t('user.itemAllergy.itemAllergy'), d.itemAllergy, itemAllergyList)
    pushMappedField(healthDetailLines, t('user.exposure.exposure'), d.exposure, exposureList)
    pushMappedField(healthDetailLines, t('user.geneticHistory.geneticHistory'), d.geneticHistory, geneticHistoryList)
    pushMappedField(healthDetailLines, t('user.diseases.diseases'), d.diseasesList, diseasesList)
    pushMappedField(healthDetailLines, t('user.surgeries.surgeries'), d.surgeriesList, surgeriesList)
    pushMappedField(healthDetailLines, t('chat.promptFatherHistory'), d.fatherDiseasesList, diseasesList)
    pushMappedField(healthDetailLines, t('chat.promptMotherHistory'), d.matherDiseasesList, diseasesList)
    pushMappedField(healthDetailLines, t('user.diseases.brothersAndSisters'), d.brothersAndSistersList, diseasesList)
    pushMappedField(healthDetailLines, t('user.diseases.children'), d.childrenList, diseasesList)
    pushMappedField(healthDetailLines, t('user.pse.sportFrequency.sportFrequency'), d.sportFrequency, sportFrequencyList)
    pushMappedField(healthDetailLines, t('user.pse.sportTimePerSession.sportTimePerSession'), d.sportTimePerSession, sportTimePerSessionList)
    pushMappedField(healthDetailLines, t('user.pse.sportType.sportType'), d.sportType, sportTypeList)
    pushMappedField(healthDetailLines, t('user.drinkingSituation.drinkingFrequency'), d.drinkingFrequency, timesList)
    pushPlainField(healthDetailLines, t('user.drinkingSituation.drinkingAge'), d.drinkingAge, t('chat.promptYearUnit'))
    pushMappedField(healthDetailLines, t('user.smokingSituation.smokingFrequency'), d.smokingFrequency, timesList)
    pushPlainField(healthDetailLines, t('user.smokingSituation.smokingAge'), d.smokingAge, t('chat.promptYearUnit'))
    pushMappedField(healthDetailLines, t('user.smokingSituation.passive'), d.smokingPassive, timesList)
    pushMappedField(healthDetailLines, t('user.eatingHabit.eatingHabit'), d.eatingHabit, eatingHabitList)
    pushSection(lines, t('chat.promptHealthDetail'), healthDetailLines)
  }

  // 最新体检数据
  if (scope.latest && data.latestCheckups && data.latestCheckups.length) {
    lines.push(`\n## ${t('chat.promptLatestCheckups')}`)
    for (const item of data.latestCheckups) {
      const typeName = item.typeName || item.checkType
      const date = item.checkupDate || ''
      let line = `【${typeName}】${date ? '(' + date + ')' : ''}`
      if (item.data && typeof item.data === 'object') {
        const metrics = Object.entries(item.data)
          .filter(([k]) => k !== AI_SUGGESTION_FIELD)
          .map(([k, v]) => `${k}:${v}`)
          .join('，')
        if (metrics) line += ` ${metrics}`
        if (item.data[AI_SUGGESTION_FIELD]) line += `。${t('common.aiSuggestion')}：${item.data[AI_SUGGESTION_FIELD]}`
      } else if (item.content) {
        line += ` ${item.content}`
      }
      lines.push(line)
    }
  }

  // 历史趋势
  if (scope.trend && data.trends && Object.keys(data.trends).length) {
    lines.push(`\n## ${t('chat.promptTrendRecent')}`)
    for (const [type, points] of Object.entries(data.trends)) {
      if (!points || !points.length) continue
      const typeName = points[0]?.typeName || type
      const trendText = points.map(p => `${p.date || ''}:${p.content || ''}`).join(' → ')
      lines.push(`【${typeName}】${trendText}`)
    }
  }

  return lines.join('\n')
}

function formatContextDataItems(items) {
  if (!Array.isArray(items)) return ''
  return items
    .map(item => {
      const text = formatPlainValue(item?.value)
      if (!item?.name || !text) return ''
      return `${item.name}: ${text}${item.unit ? ' ' + item.unit : ''}`
    })
    .filter(Boolean)
    .join(', ')
}

// 只有章节里真的有内容时才输出标题，避免 prompt 里出现空的“基本信息/健康详情”段落。
function pushSection(lines, title, sectionLines) {
  if (!sectionLines.length) return
  lines.push(`\n## ${title}`)
  lines.push(...sectionLines)
}

// 普通字段只做空值过滤和数组/字符串展开，不做字典映射，适合身高、体重、地址这类原始值。
function pushPlainField(lines, label, value, unit = '') {
  const text = formatPlainValue(value)
  if (!text) return
  lines.push(`${label}：${text}${unit ? ' ' + unit : ''}`)
}

// 字典字段会把后端编码值转换成页面同款中文/英文标签，适合 checkbox、select 这类字段。
function pushMappedField(lines, label, value, optionsFactory) {
  const text = formatMappedValue(value, optionsFactory)
  if (!text) return
  lines.push(`${label}：${text}`)
}

function formatPlainValue(value) {
  const values = normalizeValueList(value)
  return values.length ? values.join('、') : ''
}

function formatMappedValue(value, optionsFactory) {
  const values = normalizeValueList(value)
  if (!values.length) return ''
  const optionMap = buildOptionMap(optionsFactory)
  return values.map(item => optionMap.get(String(item)) || item).filter(Boolean).join('、')
}

function buildOptionMap(optionsFactory) {
  const options = typeof optionsFactory === 'function' ? optionsFactory() : optionsFactory
  return new Map((options || []).map(item => [String(item.value), item.label]))
}

// 统一把后端可能返回的数组、逗号字符串、JSON 字符串、{ label/value/name } 对象整理成可读数组。
function normalizeValueList(value) {
  if (!hasMeaningfulValue(value)) return []
  if (Array.isArray(value)) {
    return value.flatMap(item => normalizeValueList(item))
  }
  if (typeof value === 'object') {
    if (hasMeaningfulValue(value.label)) return normalizeValueList(value.label)
    if (hasMeaningfulValue(value.name)) return normalizeValueList(value.name)
    if (hasMeaningfulValue(value.value)) return normalizeValueList(value.value)
    return []
  }
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (!hasMeaningfulValue(trimmed)) return []
    if ((trimmed.startsWith('[') && trimmed.endsWith(']')) || (trimmed.startsWith('{') && trimmed.endsWith('}'))) {
      try {
        return normalizeValueList(JSON.parse(trimmed))
      } catch {
        return [trimmed]
      }
    }
    return trimmed.split(/[,，]/).map(item => item.trim()).filter(hasMeaningfulValue)
  }
  return [String(value)]
}

// prompt 里不应该喂空数组、空对象、空字符串或字符串形式的 null/undefined。
function hasMeaningfulValue(value) {
  if (value === null || value === undefined) return false
  if (Array.isArray(value)) return value.some(hasMeaningfulValue)
  if (typeof value === 'object') return Object.keys(value).length > 0
  if (typeof value === 'string') {
    const trimmed = value.trim()
    return trimmed !== '' && trimmed !== '[]' && trimmed !== '{}' && trimmed !== 'null' && trimmed !== 'undefined'
  }
  return true
}

// 基础档案里血型保存的是编码，这里补成本页面使用的固定映射。
function bloodTypeOptions() {
  return [
    { value: '1', label: 'A' },
    { value: '2', label: 'B' },
    { value: '3', label: 'AB' },
    { value: '4', label: 'O' }
  ]
}

// RH 血型同样是编码值，转成和档案表单一致的显示文案。
function rhTypeOptions() {
  return [
    { value: '1', label: t('views.urine.positive') },
    { value: '2', label: t('views.urine.negative') },
    { value: '3', label: t('views.bp.status.unknown') }
  ]
}

// ==================== 复制 ====================
function handleCopy({ message, type }) {
  if (type === 'plain') {
    chat.copyPlainAnswer(message)
  } else {
    chat.copyAnswer(message)
  }
}

// ==================== 滚动 ====================
onMounted(() => {
  nextTick(() => {
    chat.messageScroller.value = chatPanelRef.value?.messageScrollerRef
  })
  window.addEventListener('resize', onWindowResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', onWindowResize)
  document.removeEventListener('mousemove', onDragMove)
  document.removeEventListener('mouseup', onDragStop)
})

function onWindowResize() {
  if (windowX.value !== null) {
    windowX.value = clampWindowX(windowX.value)
  }
}

// ==================== 外部注入居民 ====================
function setResident(resident) {
  residentChip.value = {
    id: resident.id,
    name: resident.name,
    gender: resident.gender,
    age: resident.age,
    idCardSuffix: resident.idCardSuffix
  }
  visible.value = true
}

defineExpose({ setResident, visible })
</script>

<style>
/* ==================== 浮窗容器 ==================== */
.ai-float {
  position: relative;
  z-index: 9999;
}

/* ==================== 触发按钮 ==================== */
.ai-float__trigger {
  position: fixed;
  right: 14px;
  bottom: 14px;
  width: 52px;
  height: 52px;
  border: none;
  border-radius: 50%;
  background: linear-gradient(135deg, #7c3aed, #6366f1, #3b82f6);
  color: #fff;
  cursor: pointer;
  display: grid;
  place-items: center;
  box-shadow: 0 6px 20px rgba(99, 102, 241, 0.35);
  transition: transform 0.2s, box-shadow 0.2s;
}
.ai-float__trigger:hover {
  transform: scale(1.08);
  box-shadow: 0 8px 28px rgba(99, 102, 241, 0.45);
}

/* ==================== 窗口壳 ==================== */
.ai-float__window {
  position: fixed;
  right: 14px;
  bottom: 14px;
  width: 400px;
  height: 600px;
  display: flex;
  flex-direction: column;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 12px 40px rgba(0,0,0,0.15);
  overflow: hidden;
  transition: left 0.3s ease, right 0.3s ease, bottom 0.3s ease, width 0.3s ease, height 0.3s ease, border-radius 0.3s ease;
}
.ai-float__window--maximized {
  right: 14px;
  bottom: 14px;
  width: 80vw;
  height: 90vh;
}
.ai-float__window--dragging {
  transition: none !important;
}

/* ==================== 标题栏 ==================== */
.ai-float__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px;
  background: linear-gradient(135deg, #7c3aed, #6366f1);
  color: #fff;
  flex-shrink: 0;
  cursor: grab;
  user-select: none;
}
.ai-float__header-left {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 500;
}
.ai-float__target {
  background: rgba(255,255,255,0.2);
  padding: 1px 8px;
  border-radius: 10px;
  font-size: 12px;
}
.ai-float__header-right {
  display: flex;
  gap: 4px;
}
.ai-float__header-btn {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border: none;
  border-radius: 6px;
  background: rgba(255,255,255,0.15);
  color: #fff;
  cursor: pointer;
  transition: background 0.15s;
}
.ai-float__header-btn:hover {
  background: rgba(255,255,255,0.25);
}
.ai-float__header-action {
  border: 1px solid rgba(255,255,255,0.5);
  border-radius: 10px;
  background: transparent;
  color: rgba(255,255,255,0.9);
  font-size: 12px;
  padding: 2px 10px;
  cursor: pointer;
  line-height: 1.4;
  white-space: nowrap;
  transition: background 0.15s, border-color 0.15s;
}
.ai-float__header-action:hover {
  background: rgba(255,255,255,0.15);
  border-color: rgba(255,255,255,0.7);
}
.ai-float__window--dragging .ai-float__header {
  cursor: grabbing;
}

/* ==================== 上下文提示 ==================== */
.ai-float__context-hint {
  background: #fdf6ec;
  border-bottom: 1px solid #faecd8;
  padding: 8px 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  animation: slideDown 0.3s ease;
}
@keyframes slideDown {
  from { transform: translateY(-100%); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}
.context-hint__content {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #e6a23c;
  line-height: 1.4;
}
.context-hint__actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
.ai-float__context-hint--warning {
  background: #fef0f0;
  border-bottom-color: #fde2e2;
}
.ai-float__context-hint--warning .context-hint__content {
  color: #f56c6c;
}
</style>

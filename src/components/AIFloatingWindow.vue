<template>
  <Teleport to="body">
  <div class="ai-float">
    <!-- 悬浮触发按钮 -->
    <button v-if="!visible && !disabled" type="button" class="ai-float__trigger" @click="visible = true">
      <el-icon :size="24"><ChatDotRound /></el-icon>
    </button>

    <!-- 聊天窗口 -->
    <div
      v-show="visible"
      class="ai-float__window"
      :class="{ 'ai-float__window--maximized': maximized }"
    >
      <!-- 上下文数据提示横幅 -->
      <div v-if="showContextHint && contextStore.currentContext && !disabled" 
           class="ai-float__context-hint"
           :class="{ 'ai-float__context-hint--warning': contextHintMode === 'switch' }">
        <div class="context-hint__content">
          <el-icon><InfoFilled /></el-icon>
          <span v-if="contextHintMode === 'import'">
            检测到【{{ contextStore.currentContext.residentName }}】的【{{ contextStore.currentContext.typeName }}】数据，是否导入分析？
          </span>
          <span v-else>
            当前对话为其他居民的数据，导入【{{ contextStore.currentContext.residentName }}】的数据将清除当前对话。
          </span>
        </div>
        <div class="context-hint__actions">
          <template v-if="contextHintMode === 'import'">
            <el-button size="small" type="primary" link @click="importHealthData">导入</el-button>
          </template>
          <template v-else>
            <el-button size="small" type="warning" link @click="switchResidentAndImport">切换并导入</el-button>
          </template>
          <el-button size="small" link @click="dismissContextHint">忽略</el-button>
        </div>
      </div>

      <!-- 标题栏 -->
      <div class="ai-float__header">
        <div class="ai-float__header-left">
          <el-icon><ChatDotRound /></el-icon>
          <span>{{ $t('chat.assistantLabel') }}</span>
          <span v-if="residentChip" class="ai-float__target">@{{ residentChip.name }}</span>
        </div>
        <div class="ai-float__header-right">
          <button type="button" class="ai-float__header-btn" @click.stop="chat.openConfig()">
            <el-icon><Setting /></el-icon>
          </button>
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
        :config-visible="chat.showConfigPanel.value"
        :config-draft="chat.configDraft"
        :model-options="chat.modelOptions"
        :status-dot="chat.multiTurnEnabled.value && chat.sessionId.value ? 'active' : 'idle'"
        :has-context-messages="hasContextMessages"
        @send="handleSend"
        @stop="chat.stopChat"
        @apply-prompt="applyPrompt"
        @copy="handleCopy"
        @toggle-thoughts="chat.toggleThoughts"
        @config-close="chat.showConfigPanel.value = false"
        @config-apply="chat.applyConfig"
        @config-reset-session="resetChatSession"
        @config-clear-messages="clearConversation"
        @select-resident="selectResident"
        @search-item-hover="activeSearchIndex = $event"
        @editable-input="onEditableInput"
        @editable-keydown="onEditableKeydown"
        @editable-blur="onEditableBlur"
        @image-pick="chat.handleImagePick"
        @file-pick="chat.handleFilePick"
        @remove-image="chat.removeImage"
        @remove-file="chat.removeFile"
        @clear-input="clearInput"
        @refresh-prompts="refreshFloatingQuickPrompts"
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
import { ChatDotRound, Close, FullScreen, Setting, InfoFilled } from '@element-plus/icons-vue'
import { nextTick, onMounted, ref, watch, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import useChatContextStore from '@/store/modules/chatContext'

const props = defineProps({
  disabled: { type: Boolean, default: false }
})

const { t } = useI18n()
const chat = useChat()
const contextStore = useChatContextStore()

const showContextHint = ref(false)
// 当前提示横幅的模式：'import'=普通导入, 'switch'=切换居民警告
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

function clearConversation() {
  chat.clearMessages()
  clearInjectedContextState()
  residentChip.value = null
}

function resetChatSession() {
  chat.resetSession()
  clearInjectedContextState()
}

// ==================== 窗口状态 ====================
const visible = ref(false)
const maximized = ref(false)
const chatPanelRef = ref(null)
const floatingQuickPrompts = ref([])

function refreshFloatingQuickPrompts() {
  const source = [...chat.quickPrompts]
  const count = Math.min(source.length, maximized.value ? 12 : 3)
  for (let i = source.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[source[i], source[j]] = [source[j], source[i]]
  }
  floatingQuickPrompts.value = source.slice(0, count)
}

function toggleMaximize() {
  maximized.value = !maximized.value
  refreshFloatingQuickPrompts()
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

const checkupTypeOptions = [
  { label: '血压', value: 'BP' },
  { label: '血糖', value: 'BG' },
  { label: '血脂', value: 'BF' },
  { label: '尿酸', value: 'UA' },
  { label: '心电', value: 'ECG' },
  { label: '肺功能', value: 'LUNG' },
  { label: '中医体质', value: 'ZYTZBS' },
  { label: '血氧', value: 'BO' },
  { label: '体温', value: 'AH' },
  { label: '尿常规', value: 'UE' },
  { label: '血红蛋白', value: 'XHDB' },
  { label: '胆固醇', value: 'CHO' },
  { label: '视力', value: 'VISION' },
  { label: '腰臀比', value: 'WAIST' },
  { label: '人体成分', value: 'RTCF' },
  { label: '心理健康', value: 'SCL90' }
]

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
  let text = ''
  for (const node of el.childNodes) {
    if (node.nodeType === 3) {
      text += node.textContent
    } else if (node.nodeType === 1 && node.classList?.contains('resident-chip')) {
      text += node.textContent
    }
  }
  return text.trim()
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
    displayContent = '请综合分析我已导入的体检数据'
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
        const ctxText = formatHealthContext(residentChip.value.name, healthData, scope)
        aiPrompt = ctxText + '\n\n用户问题：' + displayContent
      }
    } catch (e) {
      console.error('获取居民健康数据失败', e)
    }
  }

  // 从聊天记录中提取尚未注入的健康数据，避免新导入时把旧数据重复喂给多轮会话
  if (injectImportedContext) {
    const sections = pendingCtxMsgs.map(ctx => {
      const dataText = ctx.data.map(d => `${d.name}: ${d.value}${d.unit}`).join(', ')
      return `【${ctx.typeName}】(${ctx.checkTime}) ${dataText}`
    })
    const hiddenPrompt = `\n\n【补充上下文 - 新导入的体检数据】\n居民：${pendingCtxMsgs[0].residentName}\n${sections.join('\n')}\n请结合当前会话中已有信息和以上新导入数据回答用户。`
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
  const lines = [`以下是居民【${name}】的健康档案数据，请基于这些数据分析并回答用户的问题。`]

  // 基本信息
  if (data.gender || data.age) {
    lines.push(`\n## 基本信息`)
    if (data.gender) lines.push(`性别：${data.gender}`)
    if (data.age) lines.push(`年龄：${data.age}岁`)
  }

  // 基础档案
  if (data.basicInfo) {
    const b = data.basicInfo
    lines.push(`\n## 基础档案`)
    if (b.height) lines.push(`身高：${b.height}cm`)
    if (b.weight) lines.push(`体重：${b.weight}kg`)
    if (b.waist) lines.push(`腰围：${b.waist}cm`)
    if (b.bloodType) lines.push(`血型：${b.bloodType}`)
    if (b.groupName) lines.push(`重点人群：${b.groupName}`)
    if (b.diseaseTypes) lines.push(`病种：${b.diseaseTypes}`)
    if (b.habits) lines.push(`生活习惯：${b.habits}`)
    if (b.healthNeeds) lines.push(`健康需求：${b.healthNeeds}`)
  }

  // 健康详情（病史、用药、生活方式等）
  if (data.healthDetail) {
    const d = data.healthDetail
    lines.push(`\n## 健康详情`)
    if (d.symptoms) lines.push(`当前症状：${d.symptoms}`)
    if (d.medicationHistory) lines.push(`用药史：${d.medicationHistory}`)
    if (d.drugAllergy) lines.push(`药物过敏：${d.drugAllergy}`)
    if (d.diseasesList) lines.push(`既往病史：${d.diseasesList}`)
    if (d.surgeriesList) lines.push(`手术史：${d.surgeriesList}`)
    if (d.fatherDiseasesList) lines.push(`父亲病史：${d.fatherDiseasesList}`)
    if (d.matherDiseasesList) lines.push(`母亲病史：${d.matherDiseasesList}`)
    if (d.sportFrequency) lines.push(`运动频率：${d.sportFrequency}`)
    if (d.drinkingFrequency) lines.push(`饮酒频率：${d.drinkingFrequency}`)
    if (d.smokingFrequency) lines.push(`吸烟频率：${d.smokingFrequency}`)
    if (d.eatingHabit) lines.push(`饮食习惯：${d.eatingHabit}`)
  }

  // 最新体检数据
  if (scope.latest && data.latestCheckups && data.latestCheckups.length) {
    lines.push(`\n## 最新体检数据`)
    for (const item of data.latestCheckups) {
      const typeName = item.typeName || item.checkType
      const date = item.checkupDate || ''
      let line = `【${typeName}】${date ? '(' + date + ')' : ''}`
      if (item.data && typeof item.data === 'object') {
        const metrics = Object.entries(item.data)
          .filter(([k]) => k !== 'AI建议')
          .map(([k, v]) => `${k}:${v}`)
          .join('，')
        if (metrics) line += ` ${metrics}`
        if (item.data['AI建议']) line += `。AI建议：${item.data['AI建议']}`
      } else if (item.content) {
        line += ` ${item.content}`
      }
      lines.push(line)
    }
  }

  // 历史趋势
  if (scope.trend && data.trends && Object.keys(data.trends).length) {
    lines.push(`\n## 历史趋势（近10次）`)
    for (const [type, points] of Object.entries(data.trends)) {
      if (!points || !points.length) continue
      const typeName = points[0]?.typeName || type
      const trendText = points.map(p => `${p.date || ''}:${p.content || ''}`).join(' → ')
      lines.push(`【${typeName}】${trendText}`)
    }
  }

  return lines.join('\n')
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
})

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
  transition: right 0.3s ease, bottom 0.3s ease, width 0.3s ease, height 0.3s ease, border-radius 0.3s ease;
}
.ai-float__window--maximized {
  right: 14px;
  bottom: 14px;
  width: 80vw;
  height: 90vh;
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

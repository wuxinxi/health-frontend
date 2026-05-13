<template>
  <Teleport to="body">
  <div class="ai-float">
    <!-- 悬浮触发按钮 -->
    <button v-if="!visible" type="button" class="ai-float__trigger" @click="visible = true">
      <el-icon :size="24"><ChatDotRound /></el-icon>
    </button>

    <!-- 聊天窗口 -->
    <div
      v-show="visible"
      class="ai-float__window"
      :class="{ 'ai-float__window--maximized': maximized }"
    >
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
        :scope-latest="scopeLatest"
        :scope-trend="scopeTrend"
        :scope-types="scopeTypes"
        :checkup-type-options="checkupTypeOptions"
        :config-visible="chat.showConfigPanel.value"
        :config-draft="chat.configDraft"
        :model-options="chat.modelOptions"
        :status-dot="chat.multiTurnEnabled.value && chat.sessionId.value ? 'active' : 'idle'"
        @send="handleSend"
        @apply-prompt="applyPrompt"
        @copy="handleCopy"
        @toggle-thoughts="chat.toggleThoughts"
        @config-close="chat.showConfigPanel.value = false"
        @config-apply="chat.applyConfig"
        @config-reset-session="chat.resetSession"
        @config-clear-messages="chat.clearMessages"
        @select-resident="selectResident"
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
import { searchResident } from '@/api/health/resident'
import { ChatDotRound, Close, FullScreen, Setting } from '@element-plus/icons-vue'
import { nextTick, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const chat = useChat()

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

watch(visible, (nextVisible) => {
  if (nextVisible) refreshFloatingQuickPrompts()
}, { immediate: true })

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
let searchTimer = null

const scopeLatest = ref(true)
const scopeTrend = ref(false)
const scopeTypes = ref([])

const checkupTypeOptions = [
  { label: '血压', value: 'bp' },
  { label: '血糖', value: 'bs' },
  { label: '血脂', value: 'cho' },
  { label: '尿酸', value: 'ua' },
  { label: '心电', value: 'ecg' },
  { label: '肺功能', value: 'lung' },
  { label: '中医体质', value: 'tcm' },
  { label: '体脂', value: 'bf' },
  { label: '血氧', value: 'spo2' },
  { label: '体温', value: 'temperature' },
  { label: '尿常规', value: 'urine' },
  { label: '血红蛋白', value: 'hemoglobin' },
  { label: '视力', value: 'vision' },
  { label: '腰臀比', value: 'whr' }
]

function onEditableInput() {
  const el = chatPanelRef.value?.editableRef
  if (!el) return
  const text = el.textContent || ''
  const atMatch = text.match(/@(\S{0,20})$/)
  if (atMatch) {
    const keyword = atMatch[1]
    if (keyword.length >= 1) {
      triggerSearch(keyword)
    } else {
      showSearchDropdown.value = false
    }
  } else {
    showSearchDropdown.value = false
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
    } catch {
      searchResults.value = []
    } finally {
      searchLoading.value = false
    }
  }, 300)
}

function selectResident(item) {
  residentChip.value = { id: item.id, name: item.name, gender: item.gender, age: item.age }
  showSearchDropdown.value = false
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
    const preNode = range.startContainer
    if (preNode.nodeType === 1 && preNode.classList?.contains('resident-chip') && range.startOffset === 0) {
      residentChip.value = null
      preNode.remove()
      e.preventDefault()
    } else if (preNode.nodeType === 3 && range.startOffset === 0) {
      const prev = preNode.previousSibling
      if (prev && prev.classList?.contains('resident-chip')) {
        residentChip.value = null
        prev.remove()
        e.preventDefault()
      }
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
  residentChip.value = null
}

// ==================== 发送 ====================
async function handleSend() {
  const content = extractEditableText()
  if (!content) return

  const attachments = [...chat.imageFiles.value, ...chat.docFiles.value].map(item => ({
    originalFilename: item.name,
    url: item.preview || item.name
  }))

  // 构建居民上下文
  let residentContext = undefined
  if (residentChip.value) {
    residentContext = {
      residentId: residentChip.value.id,
      residentName: residentChip.value.name,
      scope: {
        latest: scopeLatest.value,
        trend: scopeTrend.value,
        types: scopeTypes.value
      }
    }
  }

  clearInput()
  await chat.sendMessage(content, attachments, residentContext ? { residentContext } : {})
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
  residentChip.value = { id: resident.id, name: resident.name, gender: resident.gender, age: resident.age }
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
  right: 24px;
  bottom: 24px;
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
  right: 24px;
  bottom: 24px;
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
  right: 24px;
  bottom: 24px;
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
</style>

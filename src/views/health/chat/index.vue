<!-- Deprecated: AI chat now uses the floating/window entry. Keep this page out of active config-flow reviews. -->
<template>
  <div class="health-chat-page">
    <button type="button" class="settings-fab" @click="chat.openConfig()">
      <el-icon :size="18"><Setting /></el-icon>
    </button>
    <AIChatPanel
      ref="chatPanelRef"
      mode="page"
      :messages="chat.messages.value"
      :sending="chat.sending.value"
      :image-files="chat.imageFiles.value"
      :doc-files="chat.docFiles.value"
      :quick-prompts="pageQuickPrompts"
      :show-refresh-prompts="true"
      :config-visible="chat.showConfigPanel.value"
      :config-draft="chat.configDraft"
      :model-options="chat.modelOptions"
      :quota-info="chat.quotaInfo.value"
      :status-dot="chat.multiTurnEnabled.value && chat.sessionId.value ? 'active' : 'idle'"
      @send="handleSend"
      @stop="chat.stopChat"
      @apply-prompt="applyPrompt"
      @copy="handleCopy"
      @toggle-thoughts="chat.toggleThoughts"
      @config-close="chat.showConfigPanel.value = false"
      @config-apply="chat.applyConfig"
      @config-reset-session="chat.resetSession"
      @config-clear-messages="chat.clearMessages"
      @image-pick="chat.handleImagePick"
      @file-pick="chat.handleFilePick"
      @remove-image="chat.removeImage"
      @remove-file="chat.removeFile"
      @clear-input="clearInput"
      @refresh-prompts="refreshPageQuickPrompts"
      @editable-keydown="handleKeydown"
      @editable-paste="handlePaste"
    />
  </div>
</template>

<script setup name="HealthChat">
import AIChatPanel from '@/components/AIChatPanel.vue'
import { useChat } from '@/composables/useChat'
import { Setting } from '@element-plus/icons-vue'
import { onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const chat = useChat()
const chatPanelRef = ref(null)
const pageQuickPrompts = ref([])

function refreshPageQuickPrompts() {
  const source = [...chat.quickPrompts.value]
  const count = Math.min(source.length, 15)
  for (let i = source.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[source[i], source[j]] = [source[j], source[i]]
  }
  pageQuickPrompts.value = source.slice(0, count)
}

onMounted(() => {
  refreshPageQuickPrompts()
})

function applyPrompt(text) {
  const el = chatPanelRef.value?.editableRef
  if (el) {
    el.textContent = text
    el.focus()
  }
}

function clearInput() {
  const el = chatPanelRef.value?.editableRef
  if (el) el.textContent = ''
}

function handleKeydown(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    if (!chat.sending.value) {
      handleSend()
    }
  }
}

function handlePaste(e) {
  const text = e.clipboardData?.getData('text/plain') || ''
  if (!text) return
  e.preventDefault()

  const el = chatPanelRef.value?.editableRef
  if (!el) return
  const plainText = normalizePastedText(text)
  const selection = window.getSelection()
  if (!selection || selection.rangeCount === 0 || !el.contains(selection.anchorNode)) {
    el.appendChild(document.createTextNode(plainText))
    el.focus()
    return
  }

  const range = selection.getRangeAt(0)
  range.deleteContents()
  const textNode = document.createTextNode(plainText)
  range.insertNode(textNode)
  range.setStartAfter(textNode)
  range.collapse(true)
  selection.removeAllRanges()
  selection.addRange(range)
}

function normalizePastedText(text) {
  return String(text || '')
    .replace(/\u00a0/g, ' ')
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
}

async function handleSend() {
  const el = chatPanelRef.value?.editableRef
  const text = el ? (el.textContent || '').trim() : ''
  if (!text) return

  const attachments = [...chat.imageFiles.value, ...chat.docFiles.value].map(item => ({
    originalFilename: item.name,
    url: item.preview || item.name
  }))

  if (el) el.textContent = ''
  await chat.sendMessage(text, attachments)
}

function handleCopy({ message, type }) {
  if (type === 'plain') {
    chat.copyPlainAnswer(message)
  } else {
    chat.copyAnswer(message)
  }
}
</script>

<style scoped>
.health-chat-page {
  position: relative;
  height: calc(100vh - 84px);
  background: linear-gradient(180deg, #f0f4f8, #f9fbfa);
  overflow: hidden;
}
.settings-fab {
  position: absolute;
  top: 12px;
  right: 16px;
  z-index: 10;
  width: 36px;
  height: 36px;
  border: 1px solid #e4e0f7;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(8px);
  color: #7c3aed;
  cursor: pointer;
  display: grid;
  place-items: center;
  transition: all 0.15s;
}
.settings-fab:hover {
  background: #f5f3ff;
  box-shadow: 0 2px 8px rgba(124, 58, 237, 0.12);
}
</style>

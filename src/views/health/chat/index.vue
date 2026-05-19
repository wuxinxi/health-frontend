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

<template>
  <div class="chat-panel" :class="`chat-panel--${mode}`">
    <!-- 消息区域 -->
    <section ref="messageScrollerRef" class="chat-panel__messages">
      <div v-if="messages.length === 0" class="chat-panel__empty">
        <div class="chat-panel__empty-icon">
          <el-icon :size="28"><ChatDotRound /></el-icon>
        </div>
        <h3>{{ $t('chat.emptyTitle') }}</h3>
        <p>{{ $t('chat.emptyDesc') }}</p>
        <button
          v-if="showRefreshPrompts && quickPrompts.length"
          type="button"
          class="chat-panel__refresh-prompts"
          @click="$emit('refresh-prompts')"
        >
          {{ $t('chat.refreshPrompts') }}
        </button>
        <div v-if="quickPrompts.length" class="chat-panel__prompts">
          <button
            v-for="item in quickPrompts"
            :key="item"
            type="button"
            class="chat-panel__prompt-card"
            @click="$emit('apply-prompt', item)"
          >
            {{ item }}
          </button>
        </div>
      </div>

      <article
        v-for="message in messages"
        :key="message.id"
        :data-msg-id="message.id"
        class="msg-row"
        :class="`msg-row--${message.role}`"
      >
        <div class="msg-avatar">
          <el-icon v-if="message.role === 'assistant'"><ChatDotRound /></el-icon>
          <el-icon v-else-if="message.role === 'context'"><DataAnalysis /></el-icon>
          <el-icon v-else><User /></el-icon>
        </div>

        <div class="msg-box">
          <div v-if="message.role !== 'context'" class="msg-meta">
            <span>{{ message.role === 'assistant' ? $t('chat.assistantLabel') : message.role === 'context' ? $t('chat.contextSystemLabel') : $t('chat.userLabel') }}</span>
            <span class="msg-time">{{ message.createdAt }}</span>
          </div>

          <!-- assistant -->
          <div v-if="message.role === 'assistant'" class="msg-assistant">
            <div v-if="message.thoughts" class="think-panel" :class="{ 'think-panel--collapsed': message.thoughtsCollapsed }">
              <div class="think-title">
                <div class="think-title__main">
                  <span>{{ $t('chat.thoughtsTitle') }}</span>
                  <i v-if="message.loading && message.thoughts" class="stream-dot"></i>
                </div>
                <button type="button" class="think-toggle" @click="$emit('toggle-thoughts', message)">
                  {{ message.thoughtsCollapsed ? $t('common.expand') : $t('common.collapse') }}
                </button>
              </div>
              <div class="think-body" :style="{ '--think-mask': '#f5f3ff' }">
                <ThinkingContent
                  v-if="message.thoughtsCollapsed"
                  :content="message.thoughts"
                />
                <MarkdownViewer
                  v-else
                  :content="message.thoughts"
                  :max-lines="0"
                  :show-toggle="false"
                  mask-color="#f5f3ff"
                />
              </div>
            </div>

            <div class="answer-body">
              <MarkdownViewer
                :content="message.content || (message.loading ? $t('chat.generating') : $t('chat.emptyReply'))"
                :max-lines="0"
                mask-color="#ffffff"
              />
            </div>

            <div v-if="message.content && !message.loading" class="msg-actions">
              <span v-if="message.usage" class="usage-info">
                {{ $t('chat.tokenUsage', {
                  input: message.usage.input_tokens ?? '-',
                  output: message.usage.output_tokens ?? '-',
                  total: message.usage.total_tokens ?? '-'
                }) }}
              </span>
              <div class="action-btn-group">
                <button type="button" class="action-btn" :title="$t('chat.copyAnswer')" @click="$emit('copy', { message, type: 'markdown' })">
                  <el-icon><CopyDocument /></el-icon>
                </button>
                <button type="button" class="action-btn" :title="$t('chat.copyPlainAnswer')" @click="$emit('copy', { message, type: 'plain' })">
                  <el-icon><DocumentCopy /></el-icon>
                </button>
                <button v-if="residentChip" type="button" class="action-btn" title="导出报告" @click="handlePrintReport(message)">
                  <el-icon><Printer /></el-icon>
                </button>
              </div>
            </div>
          </div>

          <!-- user -->
          <div v-else-if="message.role === 'user'" class="msg-user">
            <p><span v-if="message.resident" class="resident-chip">@{{ message.resident.name }}</span>{{ message.content }}</p>
          </div>

          <!-- context (imported health data) -->
          <div v-else-if="message.role === 'context'" class="msg-context">
            <div class="context-card" :class="{ 'context-card--expanded': isContextExpanded(message) }">
              <div class="context-card__summary">
                <div class="context-card__summary-main">
                  <el-icon><DataAnalysis /></el-icon>
                  <span class="context-card__title">{{ $t('chat.contextImported') }}</span>
                  <el-tag size="small" type="success" effect="plain">{{ message.typeName }}</el-tag>
                </div>
                <div class="context-card__summary-meta">
                  <span>{{ contextDisplayTime(message) }}</span>
                  <button type="button" class="context-card__view" @click="toggleContextExpanded(message)">
                    {{ isContextExpanded(message) ? $t('common.collapse') : $t('common.viewDetail') }}
                  </button>
                  <button
                    v-if="!injectedContextKeys.has(contextDataKey(message))"
                    type="button"
                    class="context-card__remove"
                    :title="$t('chat.removeImportedContext')"
                    @click="$emit('remove-context', message)"
                  >
                    <el-icon><Close /></el-icon>
                  </button>
                </div>
              </div>

              <div v-if="isContextExpanded(message)" class="context-card__detail">
                <div class="context-card__info">
                  <span>{{ $t('chat.contextResident') }}{{ message.residentName }}</span>
                  <span>{{ $t('chat.contextCheckTime') }}{{ message.checkTime }}</span>
                </div>
                <div class="context-card__data">
                  <span v-for="(item, idx) in message.data" :key="idx" class="context-card__metric">
                    {{ item.name }}: <strong>{{ item.value }}</strong>{{ item.unit }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div v-if="message.attachments?.length" class="msg-assets">
            <a v-for="asset in message.attachments" :key="asset.url" class="asset-tag" :href="asset.url" target="_blank" rel="noopener noreferrer">
              <el-icon><Paperclip /></el-icon>
              <span>{{ asset.originalFilename || asset.url }}</span>
            </a>
          </div>
        </div>
      </article>
    </section>

    <!-- 居民数据范围选择 (仅在未导入当前特定页面数据时显示，节省空间并防止误操作) -->
    <div v-if="showResident && residentChip && !hasContextMessages" class="chat-panel__scope">
      <el-checkbox :model-value="scopeLatest" @update:model-value="$emit('update:scopeLatest', $event)" size="small">{{ $t('chat.scopeLatest') }}</el-checkbox>
      <el-checkbox :model-value="scopeTrend" @update:model-value="$emit('update:scopeTrend', $event)" size="small">{{ $t('chat.scopeTrend') }}</el-checkbox>
      <span class="scope-types-btn" :class="{ 'is-active': scopeTypesVisible }" @click="scopeTypesVisible = !scopeTypesVisible">
        {{ $t('chat.scopeTypes') }}{{ scopeTypes.length ? `(${scopeTypes.length})` : '' }}
        <el-icon><ArrowDown /></el-icon>
      </span>
    </div>
    <div v-if="showResident && residentChip && !hasContextMessages && scopeTypesVisible" class="chat-panel__scope-types">
      <el-checkbox-group :model-value="scopeTypes" @update:model-value="$emit('update:scopeTypes', $event)" size="small">
        <el-checkbox v-for="item in checkupTypeOptions" :key="item.value" :label="item.value" :value="item.value">{{ item.label }}</el-checkbox>
      </el-checkbox-group>
    </div>

    <!-- 附件预览 -->
    <div v-if="imageFiles.length || docFiles.length" class="chat-panel__assets">
      <div v-for="asset in imageFiles" :key="asset.uid" class="asset-preview">
        <img :src="asset.preview" :alt="asset.name" />
        <button type="button" @click="$emit('remove-image', asset.uid)">x</button>
      </div>
      <div v-for="asset in docFiles" :key="asset.uid" class="asset-preview asset-preview--file">
        <span>{{ asset.name }}</span>
        <button type="button" @click="$emit('remove-file', asset.uid)">x</button>
      </div>
    </div>

    <!-- 输入区域 -->
    <div class="chat-panel__composer">
      <div class="chat-panel__input-wrap">
        <!-- @搜索下拉 -->
        <div v-if="showResident && showSearchDropdown" class="chat-panel__search-dropdown">
          <div v-if="searchLoading" class="search-loading">{{ $t('chat.searchingResident') }}</div>
          <div
            v-for="(item, index) in searchResults"
            :key="item.id"
            :ref="el => setSearchItemRef(el, index)"
            class="search-item"
            :class="{ 'is-active': index === activeSearchIndex }"
            @mouseenter="$emit('search-item-hover', index)"
            @mousedown.prevent="$emit('select-resident', item)"
          >
            <span class="search-item__main">
              <span class="search-item__name">{{ item.name }}</span>
              <span class="search-item__meta">
                <span v-if="item.gender">{{ item.gender }}</span>
                <span v-if="item.age">{{ item.age }}{{ $t('user.ageSuffix') }}</span>
              </span>
            </span>
            <span v-if="item.idCardSuffix" class="search-item__suffix">{{ $t('chat.idCardSuffix', { suffix: item.idCardSuffix }) }}</span>
          </div>
          <div v-if="!searchLoading && searchResults.length === 0" class="search-empty">{{ $t('chat.noResident') }}</div>
        </div>

        <div
          ref="editableRef"
          class="chat-panel__editable"
          contenteditable="true"
          :data-placeholder="$t('chat.promptPlaceholder')"
          @input="$emit('editable-input', $event)"
          @keydown="$emit('editable-keydown', $event)"
          @paste="$emit('editable-paste', $event)"
          @focus="$emit('editable-focus', $event)"
          @blur="$emit('editable-blur', $event)"
        ></div>
      </div>

      <div class="chat-panel__toolbar">
        <div
          v-if="quotaInfo"
          class="quota-chip"
          :class="{
            'quota-chip--warning': quotaInfo.nearLimit,
            'quota-chip--danger': quotaInfo.exhausted
          }"
          :title="quotaInfo.usedLabel"
        >
          <span>{{ quotaInfo.label }}</span>
          <span v-if="!quotaInfo.unlimited" class="quota-chip__percent">{{ quotaInfo.percent }}%</span>
        </div>
        <label class="toolbar-btn" :title="$t('chat.imageUploadTitle')">
          <input type="file" accept="image/*" multiple class="hidden-input" @change="$emit('image-pick', $event)" />
          <el-icon><PictureRounded /></el-icon>
        </label>
        <label class="toolbar-btn" :title="$t('chat.fileUploadTitle')">
          <input type="file" multiple class="hidden-input" @change="$emit('file-pick', $event)" />
          <el-icon><FolderOpened /></el-icon>
        </label>
        <el-dropdown trigger="click" @command="(cmd) => $emit(cmd)" placement="top-start" popper-class="ai-chat-dropdown">
          <span class="toolbar-btn el-dropdown-link" :title="$t('chat.moreOptions')" style="outline: none;">
            <el-icon><More /></el-icon>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="config-reset-session">
                <el-icon><RefreshRight /></el-icon>{{ $t('chat.resetSession') }}
              </el-dropdown-item>
              <el-dropdown-item command="config-clear-messages" divided style="color: #f56c6c;">
                <el-icon><Delete /></el-icon>{{ $t('chat.clearConversation') }}
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
        <div class="toolbar-spacer"></div>
        <el-button size="small" :disabled="sending" @click="$emit('clear-input')">{{ $t('chat.clearInput') }}</el-button>
        <el-button v-if="sending" size="small" type="danger" @click="$emit('stop')">
          <el-icon class="stop-icon"><VideoPause /></el-icon>{{ $t('chat.stop') }}
        </el-button>
        <el-button v-else size="small" type="primary" @click="$emit('send')">
          {{ $t('chat.send') }}
        </el-button>
      </div>
    </div>

    <!-- 配置弹窗 -->
    <div v-if="configVisible" class="config-overlay" @click.self="$emit('config-close')">
      <section class="config-modal">
        <header class="config-modal__head">
          <div>
            <h3>{{ $t('chat.configTitle') }}</h3>
            <div class="config-status">
              <span class="status-dot" :class="configDraft.multiTurnEnabled && statusDot === 'active' ? 'status-dot--active' : 'status-dot--idle'" />
              <span>{{ configDraft.multiTurnEnabled && statusDot === 'active' ? $t('chat.multiTurn') : $t('chat.notStarted') }}</span>
            </div>
          </div>
          <button type="button" @click="$emit('config-close')"><el-icon><Close /></el-icon></button>
        </header>

        <div class="config-modal__body">
          <section class="cfg-section">
            <h4>{{ $t('chat.modelTitle') }}</h4>
            <el-select v-model="configDraft.modelId" filterable allow-create clearable default-first-option :placeholder="$t('chat.modelPlaceholder')" size="small" popper-class="chat-model-select-popper">
              <el-option v-for="item in modelOptions" :key="item" :label="item" :value="item" />
            </el-select>
          </section>

          <section class="cfg-section">
            <h4>{{ $t('chat.configTitle') }}</h4>
            <div class="cfg-toggles">
              <div class="cfg-toggle-row">
                <span>{{ $t('chat.streamOutput') }}</span>
                <el-switch v-model="configDraft.streamEnabled" size="small" />
              </div>
              <div class="cfg-toggle-row">
                <span>{{ $t('chat.multiTurn') }}</span>
                <el-switch v-model="configDraft.multiTurnEnabled" size="small" />
              </div>
              <div class="cfg-toggle-row">
                <span>{{ $t('chat.incrementalOutput') }}</span>
                <el-switch v-model="configDraft.incrementalOutput" size="small" :disabled="!configDraft.streamEnabled" />
              </div>
              <div class="cfg-toggle-row">
                <span>{{ $t('chat.enableThinking') }}</span>
                <el-switch v-model="configDraft.enableThinking" size="small" />
              </div>
              <div class="cfg-toggle-row">
                <span>{{ $t('chat.hasThoughts') }}</span>
                <el-switch v-model="configDraft.hasThoughts" size="small" />
              </div>
            </div>
          </section>

          <section class="cfg-section">
            <h4>{{ $t('chat.bizParamsTitle') }}</h4>
            <el-input v-model.trim="configDraft.factory_name" :placeholder="$t('chat.factoryNamePlaceholder')" size="small" clearable />
            <el-input v-model.trim="configDraft.assistant_name" :placeholder="$t('chat.assistantNamePlaceholder')" size="small" clearable style="margin-top:8px" />
          </section>
        </div>

        <footer class="config-modal__foot">
          <el-button size="small" plain @click="$emit('config-reset-session')">{{ $t('chat.resetSession') }}</el-button>
          <el-button size="small" plain @click="$emit('config-clear-messages')">{{ $t('chat.clearConversation') }}</el-button>
          <div class="foot-spacer"></div>
          <el-button size="small" type="primary" @click="$emit('config-apply')">{{ $t('common.submit') }}</el-button>
        </footer>
      </section>
    </div>
  </div>
</template>

<script setup>
import MarkdownViewer from '@/components/MarkdownViewer/index.vue'
import ThinkingContent from '@/components/ThinkingContent.vue'
import { printAIReport } from '@/utils/printReport'
import {
  ArrowDown, ChatDotRound, Close, CopyDocument, DocumentCopy,
  FolderOpened, Paperclip, PictureRounded, User, VideoPause, DataAnalysis, Printer,
  More, RefreshRight, Delete
} from '@element-plus/icons-vue'
import { nextTick, ref, watch } from 'vue'

const props = defineProps({
  mode: { type: String, default: 'floating' },
  messages: { type: Array, default: () => [] },
  sending: { type: Boolean, default: false },
  quickPrompts: { type: Array, default: () => [] },
  showRefreshPrompts: { type: Boolean, default: false },
  imageFiles: { type: Array, default: () => [] },
  docFiles: { type: Array, default: () => [] },
  showResident: { type: Boolean, default: false },
  residentChip: { type: Object, default: null },
  showSearchDropdown: { type: Boolean, default: false },
  searchResults: { type: Array, default: () => [] },
  searchLoading: { type: Boolean, default: false },
  activeSearchIndex: { type: Number, default: -1 },
  scopeLatest: { type: Boolean, default: true },
  scopeTrend: { type: Boolean, default: false },
  scopeTypes: { type: Array, default: () => [] },
  checkupTypeOptions: { type: Array, default: () => [] },
  configVisible: { type: Boolean, default: false },
  configDraft: { type: Object, default: () => ({}) },
  modelOptions: { type: Array, default: () => [] },
  statusDot: { type: String, default: 'idle' },
  hasContextMessages: { type: Boolean, default: false },
  injectedContextKeys: { type: Object, default: () => new Set() },
  quotaInfo: { type: Object, default: null }
})

defineEmits([
  'send', 'stop', 'apply-prompt', 'copy', 'toggle-thoughts',
  'config-open', 'config-close', 'config-apply',
  'config-reset-session', 'config-clear-messages',
  'search-resident', 'select-resident', 'search-item-hover', 'clear-resident',
  'image-pick', 'file-pick', 'remove-image', 'remove-file',
  'clear-input', 'editable-input', 'editable-keydown', 'editable-paste',
  'editable-focus', 'editable-blur',
  'update:scopeLatest', 'update:scopeTrend', 'update:scopeTypes',
  'refresh-prompts', 'remove-context'
])

const messageScrollerRef = ref(null)
const editableRef = ref(null)
const searchItemRefs = ref([])

const scopeTypesVisible = ref(false)
const expandedContextMap = ref({})

const contextDataKey = (ctx) => {
  if (!ctx) return null
  return `${ctx.type}|${ctx.residentId}|${ctx.checkTime}`
}

function isContextExpanded(message) {
  return Boolean(expandedContextMap.value[message.id])
}

function toggleContextExpanded(message) {
  expandedContextMap.value = {
    ...expandedContextMap.value,
    [message.id]: !expandedContextMap.value[message.id]
  }
}

function deleteExpandedContext(messageId) {
  const next = { ...expandedContextMap.value }
  delete next[messageId]
  expandedContextMap.value = next
}

function contextDisplayTime(message) {
  const text = message.createdAt || message.checkTime || ''
  const timeMatch = String(text).match(/(\d{2}:\d{2})(?::\d{2})?/)
  return timeMatch ? timeMatch[1] : text
}

function setSearchItemRef(el, index) {
  if (el) {
    searchItemRefs.value[index] = el
  }
}

watch(() => props.searchResults, () => {
  searchItemRefs.value = []
})

watch(() => props.activeSearchIndex, (index) => {
  if (index < 0) return
  nextTick(() => {
    searchItemRefs.value[index]?.scrollIntoView({
      block: 'nearest'
    })
  })
})

function handlePrintReport(message) {
  if (!props.residentChip) return

  const msgEl = messageScrollerRef.value?.querySelector(`[data-msg-id="${message.id}"]`)
  const contentEl = msgEl?.querySelector('.answer-body .markdown-content')
  if (!contentEl) return

  printAIReport(props.residentChip, contentEl.innerHTML)
}

defineExpose({ messageScrollerRef, editableRef, deleteExpandedContext })
</script>

<style>
/* ==================== 浮动菜单层级 ==================== */
.ai-chat-dropdown {
  z-index: 10000 !important;
}

/* ==================== 面板容器 ==================== */
.chat-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}
.chat-panel--floating {
  background: #fff;
}

/* ==================== 消息区域 ==================== */
.chat-panel__messages {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  background: #f9fbfa;
}
.chat-panel--floating .chat-panel__messages {
  background: #f9fbfa;
}
.chat-panel--page .chat-panel__messages {
  background: linear-gradient(180deg, #f0f4f8, #f9fbfa);
}
.chat-panel__empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 24px 16px;
  text-align: center;
  color: #5b5f97;
}
.chat-panel__empty-icon {
  width: 56px;
  height: 56px;
  display: grid;
  place-items: center;
  margin-bottom: 10px;
  border-radius: 18px;
  background: linear-gradient(135deg, #ede9fe, #f5f3ff);
  color: #7c3aed;
  font-size: 24px;
}
.chat-panel__empty h3 {
  margin: 0;
  color: #3b3580;
  font-size: 18px;
}
.chat-panel__empty p {
  max-width: 340px;
  margin: 6px 0 0;
  font-size: 12px;
  line-height: 1.6;
  color: #6b6e8a;
}
.chat-panel__refresh-prompts {
  margin-top: 14px;
  padding: 5px 12px;
  border: 1px solid #ddd6fe;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.72);
  color: #6d28d9;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.15s ease;
}
.chat-panel__refresh-prompts:hover {
  background: #f5f3ff;
  border-color: #c4b5fd;
}
.chat-panel__prompts {
  width: 100%;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-top: 16px;
}
.chat-panel__prompt-card {
  padding: 8px 12px;
  border: 1px solid #e4e0f7;
  border-radius: 10px;
  background: #ffffff;
  color: #312e6b;
  text-align: left;
  font-size: 12px;
  line-height: 1.5;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(124, 58, 237, 0.06);
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}
.chat-panel__prompt-card:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(124, 58, 237, 0.12);
}

/* ==================== 消息行 ==================== */
.msg-row {
  display: flex;
  gap: 8px;
  margin-bottom: 14px;
}
.msg-row--user {
  flex-direction: row-reverse;
}
.msg-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(135deg, #7c3aed, #6366f1);
  display: grid;
  place-items: center;
  color: #fff;
  flex-shrink: 0;
  font-size: 16px;
  box-shadow: 0 2px 8px rgba(124, 58, 237, 0.2);
}
.msg-row--user .msg-avatar {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  color: #fff;
  box-shadow: 0 2px 8px rgba(37, 99, 235, 0.2);
}
.msg-box {
  max-width: 85%;
  min-width: 0;
}
.msg-row--assistant .msg-box {
  width: 85%;
}
.msg-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
  font-size: 12px;
  color: #999;
}
.msg-row--user .msg-meta {
  flex-direction: row-reverse;
}
.msg-time {
  font-size: 11px;
  color: #bbb;
}
.msg-user p {
  margin: 0;
  padding: 10px 14px;
  background: linear-gradient(135deg, #e0e7ff, #eef2ff);
  border-radius: 12px 2px 12px 12px;
  white-space: pre-wrap;
  word-break: break-word;
  line-height: 1.6;
  font-size: 13px;
  color: #1e1b4b;
}
.msg-assistant {
  width: 100%;
  box-sizing: border-box;
  background: #fff;
  border-radius: 2px 12px 12px 12px;
  padding: 10px 14px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.04);
}
.msg-assets {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 6px;
}
.asset-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  font-size: 12px;
  color: #7c3aed;
  background: #f5f3ff;
  border-radius: 6px;
  text-decoration: none;
}
.asset-tag:hover {
  background: #ede9fe;
}

/* ==================== 消息操作 ==================== */
.msg-actions {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
  margin-top: 8px;
  padding-top: 6px;
  border-top: 1px dashed #f0f0f0;
}
.usage-info {
  width: 100%;
  font-size: 11px;
  color: #aaa;
  text-align: left;
}
.action-btn-group {
  display: flex;
  align-items: center;
  gap: 8px;
}
.action-btn {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: #999;
  cursor: pointer;
  transition: all 0.15s;
}
.action-btn:hover {
  background: #f5f3ff;
  color: #7c3aed;
}

/* ==================== 思考面板 ==================== */
.think-panel {
  width: 100%;
  box-sizing: border-box;
  margin-bottom: 8px;
  padding: 8px 10px;
  border-radius: 10px;
  background: #f5f3ff;
  border: 1px dashed #c4b5fd;
}
.think-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  font-size: 12px;
  color: #6d28d9;
}
.think-title__main {
  display: flex;
  align-items: center;
  gap: 6px;
}
.think-toggle {
  font-size: 11px;
  color: #7c3aed;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
}
.think-body {
  margin-top: 6px;
  font-size: 14px;
  line-height: 1.7;
  color: #5f5a72;
  letter-spacing: 0.01em;
}
.think-panel--collapsed .think-body {
  overflow: hidden;
  position: relative;
}
.think-body .markdown-content {
  color: inherit;
  font-size: inherit;
  line-height: inherit;
  letter-spacing: inherit;
}
.think-body .markdown-content p {
  margin: 0 0 0.45em;
}
.think-body .markdown-content p:last-child {
  margin-bottom: 0;
}
.think-body .markdown-content strong {
  color: #4c3f72;
  font-weight: 600;
}
.think-body .markdown-content ul,
.think-body .markdown-content ol {
  margin: 0.25em 0 0.45em;
  padding-left: 1.35em;
}
.think-body .markdown-content li {
  margin: 0.15em 0;
}
.stream-dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #7c3aed;
  animation: blink 1s infinite;
}
@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.3; }
}
.answer-body {
  color: #1f2450;
}
.answer-body .markdown-content {
  color: #1f2450;
  font-size: 14px;
  line-height: 1.75;
  letter-spacing: 0.01em;
}
.answer-body .markdown-content p {
  margin: 0 0 0.75em;
}
.answer-body .markdown-content p:last-child {
  margin-bottom: 0;
}
.answer-body .markdown-content h1,
.answer-body .markdown-content h2 {
  margin: 1.1em 0 0.55em;
  padding-bottom: 0.35em;
  border-bottom: 1px solid #e9e7f7;
  color: #211a55;
  font-weight: 700;
  line-height: 1.35;
}
.answer-body .markdown-content h1 {
  font-size: 18px;
}
.answer-body .markdown-content h2 {
  font-size: 16px;
}
.answer-body .markdown-content h3,
.answer-body .markdown-content h4 {
  margin: 0.95em 0 0.45em;
  color: #2b2363;
  font-weight: 650;
  line-height: 1.4;
}
.answer-body .markdown-content h3 {
  font-size: 15px;
}
.answer-body .markdown-content h4 {
  font-size: 14px;
}
.answer-body .markdown-content ul,
.answer-body .markdown-content ol {
  margin: 0.35em 0 0.85em;
  padding-left: 1.45em;
}
.answer-body .markdown-content li {
  margin: 0.2em 0;
}
.answer-body .markdown-content strong {
  color: #211a55;
  font-weight: 650;
}
.answer-body .markdown-content blockquote {
  margin: 0.9em 0;
  padding: 0.55em 0.8em;
  border-left: 3px solid #c4b5fd;
  border-radius: 0 8px 8px 0;
  background: #faf8ff;
  color: #50466f;
}
.answer-body .markdown-content code {
  padding: 0.12em 0.35em;
  border-radius: 4px;
  background: #f4f2ff;
  color: #6d28d9;
  font-size: 0.92em;
}
.answer-body .markdown-content table {
  margin: 14px 0;
  font-size: 13px;
  line-height: 1.55;
}
.answer-body .markdown-content th,
.answer-body .markdown-content td {
  border-color: #e3e0ef;
  padding: 8px 10px;
}
.answer-body .markdown-content th {
  background-color: #f7f5ff;
  color: #2b2363;
  border-bottom-color: #d8d2f0;
}
.answer-body .markdown-content tr:nth-child(even) {
  background-color: #fbfaff;
}
.answer-body .markdown-content tr:hover {
  background-color: #f7f5ff;
}
.answer-body .markdown-content pre {
  margin: 0.9em 0;
  padding: 12px 14px;
  border: 1px solid #e5e1f5;
  border-radius: 10px;
  background-color: #fbfaff;
  overflow-x: auto;
}
.answer-body .markdown-content pre code {
  padding: 0;
  background: transparent;
  color: #312e6b;
  font-size: 13px;
}

/* ==================== 范围选择 ==================== */
.chat-panel__scope {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 6px 16px;
  border-top: 1px solid #f0f0f0;
  background: #fafafa;
  font-size: 12px;
}
.scope-types-btn {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  cursor: pointer;
  color: #606266;
  font-size: 12px;
  user-select: none;
}
.scope-types-btn:hover { color: #7c3aed; }
.scope-types-btn.is-active { color: #7c3aed; }
.scope-types-btn.is-active .el-icon { transform: rotate(180deg); }
.scope-types-btn .el-icon { transition: transform .2s; }
.chat-panel__scope-types {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 12px;
  padding: 4px 16px 8px;
  background: #fafafa;
  font-size: 12px;
}

/* ==================== 附件预览 ==================== */
.chat-panel__assets {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 8px 16px;
  border-top: 1px solid #f0f0f0;
}
.asset-preview {
  position: relative;
  width: 60px;
  height: 60px;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #e4e0f7;
}
.asset-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.asset-preview button {
  position: absolute;
  top: 2px;
  right: 2px;
  width: 18px;
  height: 18px;
  border: none;
  border-radius: 50%;
  background: rgba(0,0,0,0.5);
  color: #fff;
  font-size: 11px;
  cursor: pointer;
  display: grid;
  place-items: center;
}
.asset-preview--file {
  display: flex;
  align-items: center;
  justify-content: center;
  width: auto;
  padding: 0 10px;
  background: #f5f3ff;
  font-size: 11px;
  color: #7c3aed;
}
.asset-preview--file button {
  top: -4px;
  right: -4px;
}

/* ==================== 输入区域 ==================== */
.chat-panel__composer {
  padding: 8px 12px 10px;
  border-top: 1px solid #eee;
  background: #fff;
  flex-shrink: 0;
}
.chat-panel__input-wrap {
  position: relative;
}
.chat-panel__editable {
  height: 6em;
  overflow-y: auto;
  padding: 8px 10px;
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  font-size: 13px;
  line-height: 1.5;
  outline: none;
  word-break: break-word;
  white-space: pre-wrap;
}
.chat-panel__editable:empty::before {
  content: attr(data-placeholder);
  color: #c0c4cc;
  pointer-events: none;
}
.chat-panel__editable:focus {
  border-color: #7c3aed;
}
.chat-panel__toolbar {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 8px;
}
.quota-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: 170px;
  height: 28px;
  padding: 0 8px;
  border: 1px solid #dbeafe;
  border-radius: 6px;
  background: #eff6ff;
  color: #1d4ed8;
  font-size: 11px;
  line-height: 1;
  white-space: nowrap;
}
.quota-chip span:first-child {
  overflow: hidden;
  text-overflow: ellipsis;
}
.quota-chip__percent {
  flex-shrink: 0;
  font-weight: 600;
}
.quota-chip--warning {
  border-color: #fde68a;
  background: #fffbeb;
  color: #b45309;
}
.quota-chip--danger {
  border-color: #fecaca;
  background: #fef2f2;
  color: #b91c1c;
}
.toolbar-btn {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 6px;
  cursor: pointer;
  color: #999;
  transition: all 0.15s;
}
.toolbar-btn:hover {
  background: #f5f3ff;
  color: #7c3aed;
}
.toolbar-spacer {
  flex: 1;
}
.hidden-input {
  display: none;
}

/* ==================== @搜索下拉 ==================== */
.chat-panel__search-dropdown {
  position: absolute;
  bottom: 100%;
  left: 0;
  right: 0;
  max-height: 200px;
  overflow-y: auto;
  background: #fff;
  border: 1px solid #e4e0f7;
  border-radius: 8px;
  box-shadow: 0 4px 16px rgba(124, 58, 237, 0.1);
  z-index: 10;
  margin-bottom: 4px;
}
.search-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 9px 12px;
  cursor: pointer;
  font-size: 13px;
  transition: background 0.15s;
}
.search-item:hover,
.search-item.is-active {
  background: #f5f3ff;
}
.search-item.is-active {
  box-shadow: inset 3px 0 0 #7c3aed;
}
.search-item__main {
  display: flex;
  align-items: baseline;
  gap: 8px;
  min-width: 0;
}
.search-item__name {
  color: #1e1b4b;
  font-weight: 600;
  white-space: nowrap;
}
.search-item__meta {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #999;
  font-size: 12px;
  white-space: nowrap;
}
.search-item__suffix {
  flex: none;
  padding: 2px 7px;
  border-radius: 999px;
  background: #f4f1ff;
  color: #7c3aed;
  font-size: 12px;
  line-height: 1.4;
  white-space: nowrap;
}
.search-loading,
.search-empty {
  padding: 12px;
  text-align: center;
  color: #999;
  font-size: 13px;
}

/* ==================== 配置弹窗 ==================== */
.config-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0,0,0,0.3);
  display: grid;
  place-items: center;
  z-index: 100;
}
.config-modal {
  width: min(420px, 90%);
  max-height: 80%;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 16px 48px rgba(0,0,0,0.15);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.config-modal__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: 16px 20px 12px;
  border-bottom: 1px solid #f0f0f0;
}
.config-modal__head h3 {
  margin: 0;
  font-size: 16px;
  color: #1e1b4b;
}
.config-modal__head button {
  background: none;
  border: none;
  cursor: pointer;
  color: #999;
  padding: 4px;
  border-radius: 6px;
}
.config-modal__head button:hover {
  background: #f5f3ff;
  color: #7c3aed;
}
.config-status {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 4px;
  font-size: 12px;
  color: #999;
}
.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}
.status-dot--active {
  background: #10b981;
  box-shadow: 0 0 6px rgba(16, 185, 129, 0.4);
}
.status-dot--idle {
  background: #d1d5db;
}
.config-modal__body {
  flex: 1;
  overflow-y: auto;
  padding: 16px 20px;
}
.cfg-section {
  margin-bottom: 16px;
}
.cfg-section h4 {
  margin: 0 0 10px;
  font-size: 13px;
  color: #6d28d9;
}
.cfg-toggles {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.cfg-toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
  color: #333;
}
.config-modal__foot {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  border-top: 1px solid #f0f0f0;
}
.foot-spacer {
  flex: 1;
}
.chat-model-select-popper {
  z-index: 10050 !important;
}
</style>

<!-- 非 scoped：动态创建的 DOM 元素没有 scoped 属性 -->
<style>
.resident-chip {
  display: inline-block;
  background: #f3f0ff;
  color: #7c3aed;
  border-radius: 4px;
  padding: 1px 6px;
  margin: 0 2px;
  font-size: 12px;
  line-height: 1.4;
  vertical-align: baseline;
  user-select: all;
}
</style>

<style scoped>
/* ==================== 导入数据卡片 ==================== */
.msg-row--context .msg-avatar {
  background: linear-gradient(135deg, #10b981, #059669);
  color: #fff;
  box-shadow: 0 2px 8px rgba(16, 185, 129, 0.2);
}
.msg-row--context .msg-box {
  width: auto;
  max-width: min(520px, 85%);
}
.context-card {
  background: #ffffff;
  border: 1px solid #d1fae5;
  border-radius: 8px;
  padding: 8px 10px;
  font-size: 13px;
  box-shadow: 0 1px 4px rgba(16, 185, 129, 0.08);
  width: fit-content;
  max-width: 100%;
  box-sizing: border-box;
}
.context-card--expanded {
  background: linear-gradient(135deg, #f0fdf4, #ecfdf5);
  padding: 10px 12px;
  width: min(520px, 100%);
}
.context-card__summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.context-card__summary-main {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 6px;
  color: #059669;
  font-weight: 600;
}
.context-card__title {
  flex-shrink: 0;
  white-space: nowrap;
}
.context-card__summary-main :deep(.el-tag) {
  max-width: 120px;
  min-width: 0;
}
.context-card__summary-main :deep(.el-tag__content) {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.context-card__summary-meta {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #6b7280;
}
.context-card__view {
  border: none;
  background: transparent;
  color: #059669;
  font-size: 12px;
  line-height: 1;
  padding: 0;
  cursor: pointer;
}
.context-card__view:hover {
  color: #047857;
  text-decoration: underline;
}
.context-card__remove {
  border: none;
  background: transparent;
  color: #9ca3af;
  width: 18px;
  height: 18px;
  padding: 0;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
}
.context-card__remove:hover {
  background: #fee2e2;
  color: #dc2626;
}
.context-card__detail {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px dashed #bbf7d0;
}
.context-card__info {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #6b7280;
  margin-bottom: 8px;
}
.context-card__data {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.context-card__metric {
  display: inline-block;
  background: #fff;
  border: 1px solid #d1fae5;
  border-radius: 6px;
  padding: 2px 8px;
  font-size: 12px;
  color: #374151;
}
.context-card__metric strong {
  color: #059669;
  font-weight: 600;
}

@media (max-width: 520px) {
  .context-card__summary {
    align-items: flex-start;
    flex-direction: column;
  }
  .context-card__summary-meta {
    width: 100%;
    justify-content: space-between;
  }
  .context-card__info {
    flex-direction: column;
    gap: 4px;
  }
}
</style>

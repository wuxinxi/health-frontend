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
        :active-search-index="activeSearchIndex"
        :scope-latest="scopeLatest"
        :scope-trend="scopeTrend"
        :scope-types="scopeTypes"
        :checkup-type-options="checkupTypeOptions"
        :config-visible="chat.showConfigPanel.value"
        :config-draft="chat.configDraft"
        :model-options="chat.modelOptions"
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

  // 构建居民健康上下文并注入 prompt
  let aiPrompt = content
  if (residentChip.value) {
    const scope = {
      latest: scopeLatest.value,
      trend: scopeTrend.value,
      types: scopeTypes.value
    }
    try {
      const ctxRes = await getResidentContext(residentChip.value.id, scope)
      const healthData = ctxRes?.data || ctxRes
      if (healthData) {
        const ctxText = formatHealthContext(residentChip.value.name, healthData, scope)
        aiPrompt = ctxText + '\n\n用户问题：' + content
      }
    } catch (e) {
      console.error('获取居民健康数据失败', e)
    }
  }

  const resident = residentChip.value ? { ...residentChip.value } : null
  const extraBody = {}
  if (aiPrompt !== content) extraBody.aiPrompt = aiPrompt
  if (resident) extraBody.resident = resident
  clearInput()
  await chat.sendMessage(content, attachments, extraBody)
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
</style>

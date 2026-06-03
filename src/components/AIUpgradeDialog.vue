<template>
  <el-dialog
    v-model="upgradeState.visible"
    :show-close="false"
    width="820px"
    append-to-body
    modal-class="ai-upgrade-modal"
    class="ai-upgrade-dialog"
  >
    <section class="upgrade-shell">
      <button type="button" class="upgrade-close" :title="$t('common.close')" @click="closeUpgradeGuide">
        <el-icon><Close /></el-icon>
      </button>

      <div class="upgrade-content">
        <div class="upgrade-left">
          <div class="upgrade-badge">
            <el-icon><Promotion /></el-icon>
            <span>{{ $t('aiUpgrade.eyebrow') }}</span>
          </div>

          <h2>{{ reasonText.title }}</h2>
          <p class="upgrade-subtitle">{{ reasonText.subtitle }}</p>

          <div class="upgrade-highlight">
            <span>{{ $t('aiUpgrade.planBadge') }}</span>
            <strong>{{ reasonText.highlight }}</strong>
          </div>

          <div class="entitlement-board">
            <div class="entitlement-column entitlement-current">
              <div class="entitlement-head">
                <span>{{ $t('aiUpgrade.currentTitle') }}</span>
                <small>{{ $t('aiUpgrade.currentTag') }}</small>
              </div>
              <ul>
                <li v-for="item in currentEntitlements" :key="item">
                  <el-icon><CircleCheckFilled /></el-icon>
                  <span>{{ item }}</span>
                </li>
              </ul>
            </div>

            <div class="entitlement-column entitlement-upgrade">
              <div class="entitlement-head">
                <span>{{ $t('aiUpgrade.unlockTitle') }}</span>
                <small>{{ $t('aiUpgrade.unlockTag') }}</small>
              </div>
              <ul>
                <li
                  v-for="(item, index) in unlockEntitlements"
                  :key="item"
                  :class="{ 'is-target': index === 0 }"
                >
                  <el-icon><Lock /></el-icon>
                  <span>{{ item }}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <aside class="upgrade-preview" aria-hidden="true">
          <div class="preview-card">
            <div class="preview-top">
              <span class="preview-dot"></span>
              <span class="preview-title">{{ $t('aiUpgrade.preview.title') }}</span>
              <span class="preview-status">{{ $t('aiUpgrade.preview.locked') }}</span>
            </div>

            <div class="preview-message preview-message-user">
              {{ $t('aiUpgrade.preview.user') }}
            </div>

            <div class="preview-message preview-message-ai">
              <div class="preview-avatar">
                <el-icon><MagicStick /></el-icon>
              </div>
              <p>{{ $t('aiUpgrade.preview.ai') }}</p>
            </div>

            <div class="preview-gate">
              <el-icon><Key /></el-icon>
              <span>{{ reasonText.title }}</span>
            </div>
          </div>
        </aside>
      </div>

      <footer class="upgrade-footer">
        <span>{{ $t('aiUpgrade.footnote') }}</span>
        <div class="upgrade-actions">
          <el-button plain @click="closeUpgradeGuide">{{ $t('aiUpgrade.later') }}</el-button>
          <el-button type="primary" class="upgrade-primary" @click="closeUpgradeGuide">
            <el-icon><Service /></el-icon>
            {{ $t('aiUpgrade.contactAdmin') }}
          </el-button>
        </div>
      </footer>
    </section>
  </el-dialog>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { CircleCheckFilled, Close, Key, Lock, MagicStick, Promotion, Service } from '@element-plus/icons-vue'
import { useAiUpgradeGuide } from '@/composables/useAiUpgradeGuide'

const { t, tm } = useI18n()
const { upgradeState, currentReason, closeUpgradeGuide } = useAiUpgradeGuide()

const reasonText = computed(() => ({
  title: t(`aiUpgrade.reasons.${currentReason.value}.title`),
  subtitle: t(`aiUpgrade.reasons.${currentReason.value}.subtitle`),
  highlight: t(`aiUpgrade.reasons.${currentReason.value}.highlight`)
}))

const currentEntitlements = computed(() => {
  const list = tm('aiUpgrade.currentEntitlements')
  return Array.isArray(list) ? list : []
})

const unlockEntitlements = computed(() => {
  const target = t(`aiUpgrade.reasons.${currentReason.value}.unlock`)
  const list = tm('aiUpgrade.unlockEntitlements')
  const source = Array.isArray(list) ? list : []
  return [target, ...source.filter(item => item !== target)].filter(Boolean)
})
</script>

<style>
.upgrade-shell {
  position: relative;
  overflow: hidden;
  isolation: isolate;
  border-radius: 8px;
  color: #102033;
  background:
    linear-gradient(135deg, rgba(37, 99, 235, 0.05), rgba(20, 184, 166, 0.08)),
    #f8fbff;
}

.upgrade-shell::before {
  content: "";
  position: absolute;
  inset: 0;
  background:
    linear-gradient(90deg, rgba(37, 99, 235, 0.045) 1px, transparent 1px),
    linear-gradient(0deg, rgba(20, 184, 166, 0.045) 1px, transparent 1px);
  background-size: 34px 34px;
  z-index: 0;
  pointer-events: none;
}

.upgrade-close {
  position: absolute;
  top: 18px;
  right: 18px;
  z-index: 4;
  width: 34px;
  height: 34px;
  border: 1px solid #dbe7f3;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.84);
  color: #2563eb;
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: all 0.16s ease;
}

.upgrade-close:hover {
  background: #ffffff;
  border-color: #bfd3f0;
  transform: translateY(-1px);
}

.upgrade-content {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 300px;
  gap: 28px;
  padding: 34px 34px 24px;
  align-items: center;
}

.upgrade-left {
  min-width: 0;
}

.upgrade-badge {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 11px;
  border-radius: 8px;
  color: #2563eb;
  background: #ffffff;
  border: 1px solid rgba(37, 99, 235, 0.14);
  font-size: 12px;
  font-weight: 750;
  box-shadow: 0 10px 24px rgba(37, 99, 235, 0.07);
}

.upgrade-left h2 {
  margin: 26px 0 10px;
  color: #0f172a;
  font-size: 34px;
  line-height: 1.16;
  font-weight: 850;
  letter-spacing: 0;
}

.upgrade-subtitle {
  max-width: 470px;
  margin: 0;
  color: #52647a;
  font-size: 14px;
  line-height: 1.8;
}

.upgrade-highlight {
  display: flex;
  align-items: center;
  gap: 12px;
  max-width: 490px;
  margin-top: 20px;
  padding: 12px 14px;
  border-radius: 8px;
  background: #ffffff;
  border: 1px solid rgba(20, 184, 166, 0.18);
  box-shadow: 0 14px 36px rgba(15, 23, 42, 0.07);
}

.upgrade-highlight span {
  flex: none;
  padding: 5px 8px;
  border-radius: 8px;
  color: #0d9488;
  background: #ccfbf1;
  font-size: 12px;
  font-weight: 800;
}

.upgrade-highlight strong {
  min-width: 0;
  color: #1f2a3d;
  font-size: 13px;
  line-height: 1.5;
}

.entitlement-board {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-top: 18px;
}

.entitlement-column {
  min-width: 0;
  padding: 16px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.82);
  border: 1px solid #e4edf7;
}

.entitlement-upgrade {
  border-color: rgba(37, 99, 235, 0.2);
  background: linear-gradient(180deg, #ffffff, #eff6ff);
  box-shadow: 0 18px 42px rgba(37, 99, 235, 0.1);
}

.entitlement-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
}

.entitlement-head span {
  color: #122033;
  font-size: 14px;
  font-weight: 850;
}

.entitlement-head small {
  flex: none;
  padding: 4px 7px;
  border-radius: 8px;
  color: #64748b;
  background: #f1f5f9;
  font-size: 11px;
  font-weight: 750;
}

.entitlement-upgrade .entitlement-head small {
  color: #1d4ed8;
  background: #dbeafe;
}

.entitlement-column ul {
  display: grid;
  gap: 9px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.entitlement-column li {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  min-width: 0;
  color: #475569;
  font-size: 13px;
  line-height: 1.45;
  font-weight: 650;
}

.entitlement-column li .el-icon {
  flex: none;
  margin-top: 2px;
  font-size: 15px;
}

.entitlement-current li .el-icon {
  color: #0d9488;
}

.entitlement-upgrade li .el-icon {
  color: #2563eb;
}

.entitlement-upgrade li.is-target {
  padding: 9px 10px;
  margin: -4px -6px 0;
  border-radius: 8px;
  color: #172033;
  background: #ffffff;
  box-shadow: inset 0 0 0 1px rgba(37, 99, 235, 0.14);
}

.upgrade-preview {
  position: relative;
}

.preview-card {
  position: relative;
  padding: 18px;
  border-radius: 8px;
  background: #ffffff;
  border: 1px solid rgba(37, 99, 235, 0.14);
  box-shadow: 0 24px 54px rgba(15, 23, 42, 0.13);
}

.preview-card::before {
  content: "";
  position: absolute;
  inset: 12px -10px -12px 16px;
  z-index: -1;
  border-radius: 8px;
  background: linear-gradient(135deg, rgba(37, 99, 235, 0.18), rgba(20, 184, 166, 0.14));
  border: 1px solid rgba(37, 99, 235, 0.1);
}

.preview-top {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 18px;
}

.preview-dot {
  width: 8px;
  height: 8px;
  border-radius: 8px;
  background: #14b8a6;
}

.preview-title {
  min-width: 0;
  flex: 1;
  color: #172033;
  font-size: 13px;
  font-weight: 850;
}

.preview-status {
  flex: none;
  padding: 4px 7px;
  border-radius: 8px;
  color: #b45309;
  background: #fef3c7;
  font-size: 11px;
  font-weight: 850;
}

.preview-message {
  border-radius: 8px;
  font-size: 13px;
  line-height: 1.6;
}

.preview-message-user {
  width: fit-content;
  max-width: 220px;
  margin-left: auto;
  padding: 10px 12px;
  color: #ffffff;
  background: linear-gradient(135deg, #2563eb, #0d9488);
}

.preview-message-ai {
  display: flex;
  gap: 10px;
  margin-top: 14px;
  padding: 13px;
  color: #344256;
  background: #f8fafc;
  border: 1px solid #e6eef7;
}

.preview-avatar {
  flex: none;
  width: 28px;
  height: 28px;
  display: grid;
  place-items: center;
  border-radius: 8px;
  color: #ffffff;
  background: #2563eb;
}

.preview-message-ai p {
  margin: 0;
}

.preview-gate {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 16px;
  padding: 12px;
  border-radius: 8px;
  color: #1d4ed8;
  background: #eff6ff;
  font-size: 13px;
  font-weight: 800;
}

.upgrade-footer {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding: 0 34px 30px;
  color: #758397;
}

.upgrade-footer > span {
  max-width: 430px;
  font-size: 12px;
  line-height: 1.6;
}

.upgrade-actions {
  flex: none;
  display: flex;
  align-items: center;
  gap: 10px;
}

.upgrade-primary {
  border: none;
  background: linear-gradient(135deg, #2563eb, #0d9488);
  box-shadow: 0 12px 24px rgba(37, 99, 235, 0.22);
}

@media (max-width: 720px) {
  .upgrade-content {
    grid-template-columns: 1fr;
  }

  .upgrade-preview {
    display: none;
  }
}

@media (max-width: 560px) {
  .upgrade-content {
    padding: 28px 22px 20px;
  }

  .upgrade-left h2 {
    font-size: 28px;
  }

  .entitlement-board {
    grid-template-columns: 1fr;
  }

  .upgrade-footer {
    align-items: stretch;
    flex-direction: column;
    padding: 0 22px 24px;
  }

  .upgrade-actions {
    justify-content: flex-end;
  }
}
</style>

<style>
.ai-upgrade-dialog.el-dialog {
  padding: 0;
  width: min(820px, calc(100vw - 32px));
  margin: 0 !important;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 32px 88px rgba(15, 23, 42, 0.3);
}

.ai-upgrade-dialog .el-dialog__header,
.ai-upgrade-dialog .el-dialog__body {
  padding: 0;
}

.ai-upgrade-modal {
  backdrop-filter: blur(8px);
}

.ai-upgrade-modal .el-overlay-dialog {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px 16px;
}

.ai-upgrade-modal .upgrade-shell {
  max-height: calc(100vh - 48px);
  overflow-y: auto;
}
</style>

<template>
  <el-dialog :model-value="modelValue" :title="t(unbinding ? 'arcsoftConfirmation.unbindTitle' : 'arcsoftConfirmation.bindTitle')"
    width="min(480px, 92vw)" append-to-body :close-on-click-modal="false"
    @update:model-value="emit('update:modelValue', $event)">
    <div class="confirmation-note" :class="{ danger: unbinding }">
      <el-icon :size="20"><WarningFilled /></el-icon>
      <p>{{ t(unbinding ? 'arcsoftConfirmation.unbindRisk' : 'arcsoftConfirmation.bindRisk') }}</p>
    </div>
    <dl class="confirmation-details">
      <div><dt>{{ t('device.deviceId') }}</dt><dd>{{ deviceId }}</dd></div>
      <div><dt>{{ t('arcsoftApplication.application') }}</dt><dd>{{ license?.applicationName }}</dd></div>
      <div><dt>{{ t('arcsoftApplication.channel') }}</dt><dd>{{ license?.channel }}</dd></div>
      <div><dt>{{ t('arcsoftManagement.maskedKey') }}</dt><dd class="masked-key">{{ license?.maskedKey }} · #{{ license?.id }}</dd></div>
    </dl>
    <template #footer>
      <el-button @click="emit('update:modelValue', false)">{{ t('common.cancel') }}</el-button>
      <el-button :type="unbinding ? 'danger' : 'primary'" :disabled="remaining > 0" @click="confirm">
        {{ remaining > 0 ? t('arcsoftConfirmation.countdown', { action: actionLabel, seconds: remaining }) : actionLabel }}
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { WarningFilled } from '@element-plus/icons-vue';

const props = defineProps({
  modelValue: Boolean,
  action: { type: String, default: 'bind' },
  license: { type: Object, default: null },
  deviceId: { type: String, default: '' },
});
const emit = defineEmits(['update:modelValue', 'confirm']);
const { t } = useI18n();
const unbinding = computed(() => props.action === 'unbind');
const actionLabel = computed(() => t(unbinding.value ? 'arcsoftConfirmation.confirmUnbind' : 'arcsoftConfirmation.confirmBind'));
const remaining = ref(0);
let deadline = 0;
let timer = null;

function clearTimer() {
  if (timer !== null) clearInterval(timer);
  timer = null;
}

function updateRemaining() {
  remaining.value = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
  if (remaining.value === 0) clearTimer();
}

watch(() => props.modelValue, visible => {
  clearTimer();
  if (!visible) return;
  deadline = Date.now() + (unbinding.value ? 5000 : 3000);
  updateRemaining();
  timer = setInterval(updateRemaining, 100);
}, { immediate: true });

function confirm() {
  updateRemaining();
  if (props.modelValue && remaining.value === 0) emit('confirm');
}

onBeforeUnmount(clearTimer);
</script>

<style scoped>
.confirmation-note { display:flex; align-items:flex-start; gap:10px; padding:14px 16px; border-radius:8px; background:var(--el-color-primary-light-9); color:var(--el-color-primary); }
.confirmation-note.danger { background:var(--el-color-danger-light-9); color:var(--el-color-danger); }
.confirmation-note .el-icon { flex-shrink:0; margin-top:2px; }
.confirmation-note p { margin:0; font-size:13px; line-height:1.7; }
.confirmation-details { margin:20px 0 4px; padding:0 4px; }
.confirmation-details div { display:flex; gap:20px; margin-top:12px; line-height:1.5; }
.confirmation-details dt { flex:0 0 80px; color:var(--el-text-color-secondary); font-size:13px; }
.confirmation-details dd { margin:0; color:var(--el-text-color-primary); overflow-wrap:anywhere; }
.masked-key { font-family:monospace; }
</style>

<template>
  <el-popover trigger="click" placement="bottom-end" :width="360" :show-arrow="false"
    :title="$t('device.arcSoftLicense')" :teleported="false">
    <template #reference>
      <el-button link :disabled="disabled || unbinding" :icon="Key" :type="hasLicense ? 'primary' : 'info'">
        {{ $t('device.arcSoftLicenseEntry') }}
      </el-button>
    </template>

    <el-button v-if="statusFailed" link type="primary" :disabled="disabled || unbinding" :loading="checkingStatus" @click="loadBoundLicense()">
      {{ $t('device.arcSoftRetryStatus') }}
    </el-button>
    <div v-else-if="boundLicense" class="license-summary">
      <div class="license-summary-header"><strong>{{ boundLicense.applicationName }}</strong><el-tag type="success" size="small" effect="plain">{{ $t('device.arcSoftLicenseConfigured') }}</el-tag></div>
      <div class="license-channel">{{ boundLicense.channel }} · ArcSoft V{{ boundLicense.sdkVersion }}</div>
      <div class="license-key">{{ boundLicense.maskedKey }}<span>#{{ boundLicense.id }}</span></div>
      <div class="license-actions"><el-button link type="danger" :icon="Unlock" :disabled="disabled || checkingStatus" :loading="unbinding" @click="unbindLicense">{{ t('arcsoftConfirmation.unbind') }}</el-button></div>
    </div>
    <template v-else>
      <div class="license-hint">{{ $t('device.arcSoftOptional') }}</div>
      <el-select :model-value="modelValue" filterable remote clearable :teleported="false"
        :disabled="disabled || checkingStatus || unbinding" :loading="loadingOptions"
        :placeholder="$t('device.arcSoftSelectLicense')" :no-data-text="emptyMessage" class="license-select"
        :remote-method="findOptions" @visible-change="onDropdownVisible" @update:model-value="emit('update:modelValue', $event)">
        <el-option v-for="license in options" :key="license.id" :value="license.id" class="license-option"
          :label="`${license.applicationName} · ${license.maskedKey} · #${license.id}`">
          <div class="license-option-title">{{ license.applicationName }}<span>{{ license.maskedKey }}</span></div>
          <small>{{ license.channel }} · V{{ license.sdkVersion }} · #{{ license.id }}</small>
        </el-option>
      </el-select>
      <div v-if="selectedLicense" class="selected-license"><el-icon><CircleCheckFilled /></el-icon><span>{{ selectedLicense.applicationName }} · {{ selectedLicense.channel }}</span></div>
    </template>
    <el-alert v-if="unbindNotice" :title="t(unbindNotice)" :type="unbindNotice === 'arcsoftConfirmation.unbindNotApplied' ? 'error' : 'warning'"
      :closable="false" show-icon class="unbind-notice" />
  </el-popover>
  <ArcSoftConfirmationDialog :model-value="confirmationOpen" :action="confirmationAction"
    :license="confirmationLicense" :device-id="deviceId"
    @update:model-value="value => { if (!value) finishConfirmation(false) }" @confirm="finishConfirmation(true)" />
</template>

<script setup>
import { computed, onBeforeUnmount, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { ElMessage } from 'element-plus';
import { Key, CircleCheckFilled, Unlock } from '@element-plus/icons-vue';
import ArcSoftConfirmationDialog from './ArcSoftConfirmationDialog.vue';
import { getArcSoftLicense, listAvailableArcSoftLicenses, unbindArcSoftLicense } from '@/api/health/arcsoftLicense';

const props = defineProps({ modelValue: Number, devicePk: [Number, String], deviceId: String, disabled: Boolean });
const emit = defineEmits(['update:modelValue']);
const { t } = useI18n();

const boundLicense = ref(null);
const checkingStatus = ref(false);
const statusFailed = ref(false);
const options = ref([]);
const loadingOptions = ref(false);
const filtering = ref(false);
let optionsRequest = 0;
let statusRequest = 0;
let disposed = false;
const unbindNotice = ref('');
const unbinding = ref(false);
const confirmationOpen = ref(false);
const confirmationAction = ref('bind');
const confirmationLicense = ref(null);
let resolveConfirmation = null;

function requestConfirmation(action, license) {
  if (resolveConfirmation) return Promise.resolve(false);
  confirmationAction.value = action;
  confirmationLicense.value = { ...license };
  confirmationOpen.value = true;
  return new Promise(resolve => { resolveConfirmation = resolve; });
}

function finishConfirmation(accepted) {
  confirmationOpen.value = false;
  const resolve = resolveConfirmation;
  resolveConfirmation = null;
  resolve?.(accepted);
}

async function confirmBinding() {
  if (props.modelValue == null) return true;
  const license = selectedLicense.value;
  if (!license || checkingStatus.value || statusFailed.value || unbinding.value) return false;
  const accepted = await requestConfirmation('bind', license);
  return accepted && props.modelValue === license.id;
}

async function unbindLicense() {
  if (props.disabled || unbinding.value || checkingStatus.value || statusFailed.value || !boundLicense.value) return;
  const license = { ...boundLicense.value };
  const devicePk = props.devicePk;
  const accepted = await requestConfirmation('unbind', license);
  if (!accepted || disposed || props.devicePk !== devicePk || boundLicense.value?.id !== license.id) return;
  unbinding.value = true;
  unbindNotice.value = '';
  try {
    await unbindArcSoftLicense(devicePk, license.id);
    if (disposed) return;
    ++optionsRequest;
    options.value = [];
    emit('update:modelValue', null);
    const verified = await loadBoundLicense({ silent: true });
    if (disposed) return;
    if (!verified) {
      unbindNotice.value = 'arcsoftConfirmation.unbindUnverified';
      ElMessage.warning(t(unbindNotice.value));
    } else if (String(boundLicense.value?.id) === String(license.id)) {
      unbindNotice.value = 'arcsoftConfirmation.unbindNotApplied';
      ElMessage.error(t(unbindNotice.value));
    } else if (boundLicense.value != null) {
      unbindNotice.value = 'arcsoftConfirmation.bindingChanged';
      ElMessage.warning(t(unbindNotice.value));
    } else {
      ElMessage.success(t('arcsoftConfirmation.unbindSuccess'));
    }
  } catch (error) {
    if (disposed) return;
    if (error?.messageKey) ElMessage.error(t(error.messageKey));
    await loadBoundLicense({ silent: true });
    if (!disposed) unbindNotice.value = 'arcsoftConfirmation.unbindRequestFailed';
  } finally {
    unbinding.value = false;
  }
}

defineExpose({ confirmBinding });
onBeforeUnmount(() => {
  disposed = true;
  ++statusRequest;
  ++optionsRequest;
  finishConfirmation(false);
});

const selectedLicense = computed(() => options.value.find(option => option.id === props.modelValue))
const hasLicense = computed(() => !statusFailed.value && (boundLicense.value != null || props.modelValue != null));
const emptyMessage = computed(() => t(filtering.value ? 'device.arcSoftNoMatches' : 'device.arcSoftNoStock'));

async function loadBoundLicense({ silent = false } = {}) {
  if (props.devicePk == null || disposed) return false;
  const requestId = ++statusRequest;
  const devicePk = props.devicePk;
  checkingStatus.value = true;
  statusFailed.value = false;
  try {
    const response = await getArcSoftLicense(devicePk, { silentError: silent });
    if (disposed || requestId !== statusRequest || devicePk !== props.devicePk) return false;
    boundLicense.value = response.data ?? null;
    unbindNotice.value = '';
    return true;
  } catch (error) {
    if (disposed || requestId !== statusRequest || devicePk !== props.devicePk) return false;
    statusFailed.value = true;
    if (!silent && error?.messageKey) ElMessage.error(t(error.messageKey));
    return false;
  } finally {
    if (!disposed && requestId === statusRequest) checkingStatus.value = false;
  }
}

function onDropdownVisible(visible) {
  if (visible) findOptions('');
}

async function findOptions(value) {
  const requestId = ++optionsRequest;
  const query = value.trim();
  const stockId = /^#(\d+)$/.exec(query)?.[1];
  const suffix = query.replace(/^\*{4}/, '');
  filtering.value = Boolean(query);
  if (query && !stockId && !/^[a-zA-Z0-9-]{4}$/.test(suffix)) {
    options.value = [];
    loadingOptions.value = false;
    return;
  }

  loadingOptions.value = true;
  try {
    const params = stockId ? { stockId } : suffix ? { suffix } : undefined;
    const response = await listAvailableArcSoftLicenses(params);
    if (requestId === optionsRequest) {
      // 保留当前选中的选项标签，直至用户清除或选择另一个授权。
      const selected = options.value.find(option => option.id === props.modelValue);
      const available = response.data;
      options.value = selected && !available.some(option => option.id === selected.id)
        ? [selected, ...available]
        : available;
    }
  } catch {
    if (requestId === optionsRequest) {
      options.value = options.value.filter(option => option.id === props.modelValue);
    }
  } finally {
    if (requestId === optionsRequest) loadingOptions.value = false;
  }
}

loadBoundLicense();
</script>

<style scoped>
.unbind-notice { margin-top:12px; }
.license-actions { margin-top:12px; padding-top:10px; border-top:1px solid var(--el-border-color-lighter); text-align:right; }
.license-summary { background:var(--el-fill-color-light); border:1px solid var(--el-border-color-lighter); border-radius:8px; padding:14px; }
.license-summary-header { display:flex; gap:12px; align-items:center; justify-content:space-between; }
.license-summary-header strong { overflow:hidden; text-overflow:ellipsis; }
.license-channel { font-size:12px; color:var(--el-text-color-secondary); margin:8px 0 14px; }
.license-key { display:flex; justify-content:space-between; font-family:monospace; }
.license-key span { color:var(--el-text-color-secondary); }
.license-option { height:auto; min-height:58px; padding:8px 16px; line-height:20px; }
.license-option-title { display:flex; justify-content:space-between; gap:14px; }
.license-option-title span { font-family:monospace; }
.license-option small { color:var(--el-text-color-secondary); }
.selected-license { display:flex; align-items:center; gap:6px; margin-top:12px; color:var(--el-color-success); font-size:12px; }

.license-select {
  width: 100%;
}

.license-hint {
  margin-bottom: 8px;
  color: var(--el-text-color-secondary);
  font-size: 12px;
  line-height: 1.5;
}
</style>

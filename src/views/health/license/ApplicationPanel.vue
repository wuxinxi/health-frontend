<template>
  <section>
    <div class="panel-toolbar">
      <div><h3>{{ t('arcsoftApplication.applications') }}</h3><p>{{ t('arcsoftApplication.applicationHint') }}</p></div>
      <el-button v-hasPermi="['health:arcsoftLicense:add']" type="primary" icon="Plus" @click="open()">{{ t('arcsoftApplication.add') }}</el-button>
    </div>
    <el-table v-loading="loading" :data="rows" row-key="id">
      <el-table-column :label="t('arcsoftApplication.application')" min-width="210">
        <template #default="{ row }"><div class="app-cell"><span class="app-avatar"><el-icon><Key /></el-icon></span><div><strong>{{ row.name }}</strong><small>{{ row.channel }}</small></div></div></template>
      </el-table-column>
      <el-table-column label="App ID" prop="appId" min-width="160" show-overflow-tooltip />
      <el-table-column :label="t('arcsoftApplication.inventory')" min-width="168">
        <template #default="{ row }"><span class="inventory-count">{{ row.stockCount }}</span><span class="inventory-detail">{{ t('arcsoftApplication.boundCount', { count: row.boundCount }) }}</span></template>
      </el-table-column>
      <el-table-column :label="t('arcsoftApplication.component')" min-width="135"><template #default="{ row }"><el-tag effect="plain" size="small">V{{ row.sdkVersion }}</el-tag><span class="component-version">{{ row.soVersion }}</span></template></el-table-column>
      <el-table-column :label="t('arcsoftApplication.status')" width="100"><template #default="{ row }"><span class="status" :class="{ enabled: row.enabled }">{{ t(row.enabled ? 'arcsoftApplication.enabled' : 'arcsoftApplication.disabled') }}</span></template></el-table-column>
      <el-table-column :label="t('device.updateTime')" prop="updateTime" width="168" />
      <el-table-column :label="t('views.operation')" width="140" align="center" fixed="right"><template #default="{ row }">
        <el-button v-hasPermi="['health:arcsoftLicense:edit']" link type="primary" @click="open(row)">{{ t('common.edit') }}</el-button>
        <el-button v-if="!row.stockCount" v-hasPermi="['health:arcsoftLicense:remove']" link type="danger" @click="remove(row)">{{ t('common.delete') }}</el-button>
      </template></el-table-column>
    </el-table>
    <el-dialog v-model="visible" :title="t(model.id ? 'arcsoftApplication.edit' : 'arcsoftApplication.add')" width="min(680px, 94vw)" top="6vh" :close-on-click-modal="false" :close-on-press-escape="!saving" :show-close="!saving" @closed="model.sdkKey = ''">
      <el-form ref="form" :model="model" :rules="rules" label-position="top" @submit.prevent class="application-form">
        <div class="form-section-title">{{ t('arcsoftApplication.basic') }}<el-tag size="small" effect="plain">ArcSoft V5</el-tag></div>
        <div class="form-grid">
          <el-form-item :label="t('arcsoftApplication.name')" prop="name"><el-input v-model.trim="model.name" :maxlength="64" /></el-form-item>
          <el-form-item :label="t('arcsoftApplication.channel')" prop="channel"><el-input v-model.trim="model.channel" :maxlength="64" /></el-form-item>
        </div>
        <div class="form-section-title">{{ t('arcsoftApplication.credentials') }}<span v-if="locked">{{ t('arcsoftApplication.locked') }}</span></div>
        <el-alert v-if="locked" :title="t('arcsoftApplication.lockHint')" type="info" :closable="false" show-icon class="lock-hint" />
        <el-form-item label="App ID" prop="appId"><el-input v-model.trim="model.appId" :disabled="locked" maxlength="128" autocomplete="off" /></el-form-item>
        <el-form-item label="SDK Key" prop="sdkKey"><el-input v-model.trim="model.sdkKey" :disabled="locked" maxlength="256" type="password" show-password autocomplete="new-password" :placeholder="model.id ? t('arcsoftApplication.keepKey') : ''" /></el-form-item>
        <div class="form-section-title">{{ t('arcsoftApplication.package') }}<span>arm64-v8a · ZIP</span></div>
        <el-form-item :label="t('arcsoftApplication.objectKey')" prop="soObjectKey"><el-input v-model.trim="model.soObjectKey" :disabled="locked" maxlength="256" placeholder="arcsoft_face_v5_so_v202512.zip" /><small class="field-hint">{{ t('arcsoftApplication.packageHint') }}</small></el-form-item>
        <div class="package-grid">
          <el-form-item :label="t('arcsoftApplication.version')" prop="soVersion"><el-input-number v-model="model.soVersion" :disabled="locked" :min="1" :max="2147483647" :precision="0" controls-position="right" /></el-form-item>
          <el-form-item label="ZIP SHA256" prop="soSha256">
            <el-input v-model.trim="model.soSha256" :disabled="locked" maxlength="64" />
            <small class="field-hint sha-hint">
              {{ t('arcsoftApplication.shaHint') }}
              <code class="sha-command">shasum -a 256 arcsoft_face_v5_so_v202512.zip</code>
            </small>
          </el-form-item>
        </div>
        <div class="enable-row"><div><strong>{{ t('arcsoftApplication.enableApplication') }}</strong><small>{{ t('arcsoftApplication.enableHint') }}</small></div><el-switch v-model="model.enabled" /></div>
      </el-form>
      <template #footer><el-button :disabled="saving" @click="visible = false">{{ t('common.cancel') }}</el-button><el-button type="primary" :loading="saving" @click="save">{{ t('views.confirm') }}</el-button></template>
    </el-dialog>
  </section>
</template>

<script setup>
import { computed, getCurrentInstance, nextTick, onMounted, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Key } from '@element-plus/icons-vue'
import { listApplications, saveApplication, deleteApplication } from '@/api/health/arcsoftApplication'
const emit = defineEmits(['changed'])
const { t } = useI18n()
const { proxy } = getCurrentInstance()
const rows = ref([]), loading = ref(false), visible = ref(false), saving = ref(false), form = ref()
const model = reactive({})
const locked = computed(() => Number(model.stockCount) > 0)
const required = () => ({ required: true, message: t('arcsoftApplication.required'), trigger: 'blur' })
const rules = computed(() => ({
  name: [required()], channel: [required()], appId: [required(), { pattern: /^[A-Za-z0-9+/=_-]+$/, message: t('arcsoftApplication.invalidCredential'), trigger: 'blur' }],
  sdkKey: [{ required: !model.id, message: t('arcsoftApplication.required'), trigger: 'blur' }, { validator: (_, value, done) => !value || /^[A-Za-z0-9+/=_-]+$/.test(value) ? done() : done(new Error(t('arcsoftApplication.invalidCredential'))), trigger: 'blur' }],
  soObjectKey: [required(), { validator: (_, value, done) => /^[A-Za-z0-9_./-]+\.zip$/.test(value) && !value.startsWith('/') && !value.includes('..') ? done() : done(new Error(t('arcsoftApplication.invalidPath'))), trigger: 'blur' }],
  soVersion: [required()], soSha256: [{ required: true, pattern: /^[a-fA-F0-9]{64}$/, message: t('arcsoftApplication.invalidSha'), trigger: 'blur' }]
}))
let requestId = 0
async function load() {
  const request = ++requestId
  loading.value = true
  try { const result = await listApplications(); if (request === requestId) rows.value = result.data }
  finally { if (request === requestId) loading.value = false }
}
function open(row) {
  Object.assign(model, { id: null, name: '', channel: '', sdkVersion: 5, appId: '', sdkKey: '', soObjectKey: '', soVersion: 202512, soSha256: '', enabled: true, stockCount: 0 }, row ?? {}, { sdkKey: '' })
  visible.value = true
  nextTick(() => form.value?.clearValidate())
}
async function save() {
  if (saving.value) return
  saving.value = true
  try {
    if (!await form.value.validate()) return
    const { name, channel, sdkVersion, appId, sdkKey, soObjectKey, soVersion, soSha256, enabled } = model
    await saveApplication(model.id, { name, channel, sdkVersion, appId, sdkKey, soObjectKey, soVersion, soSha256, enabled })
    visible.value = false
    proxy.$modal.msgSuccess(t(model.id ? 'views.editSuccess' : 'views.addSuccess'))
    await load()
    emit('changed')
  } catch { /* 表单或请求工具展示错误。 */ }
  finally { saving.value = false }
}
async function remove(row) {
  try {
    await proxy.$modal.confirm(t('arcsoftApplication.removeConfirm', { name: row.name }))
    await deleteApplication(row.id)
    await load()
    emit('changed')
  } catch { /* 取消确认或请求工具展示错误。 */ }
}
onMounted(() => load().catch(() => {}))
</script>

<style scoped>
.panel-toolbar { display:flex; align-items:center; justify-content:space-between; gap:20px; margin:0 0 22px; }
h3 { margin:0 0 8px; font-size:16px; color:var(--el-text-color-primary); }
p { margin:0; font-size:13px; color:var(--el-text-color-secondary); }
.app-cell { display:flex; gap:12px; align-items:center; padding:5px 0; }
.app-avatar { width:36px; height:36px; border-radius:10px; display:grid; place-items:center; color:var(--el-color-primary); background:var(--el-color-primary-light-9); }
.app-cell strong,.app-cell small { display:block; }
.app-cell small { font-size:12px; color:var(--el-text-color-secondary); margin-top:3px; }
.inventory-count { font-weight:600; font-size:16px; margin-right:12px; }
.inventory-detail,.component-version { font-size:12px; color:var(--el-text-color-secondary); }
.component-version { margin-left:8px; }
.status { font-size:13px; }
.status::before { content:''; display:inline-block; width:6px; height:6px; margin-right:7px; border-radius:50%; background:var(--el-text-color-placeholder); }
.status.enabled::before { background:var(--el-color-success); }
.application-form { padding:0 6px 0 4px; max-height:calc(88vh - 150px); overflow-y:auto; }
.form-section-title { display:flex; justify-content:space-between; align-items:center; font-size:14px; font-weight:600; color:var(--el-text-color-primary); margin:4px 0 16px; }
.form-section-title:not(:first-child) { border-top:1px solid var(--el-border-color-lighter); padding-top:18px; }
.form-section-title span { font-size:12px; font-weight:400; color:var(--el-text-color-secondary); }
.form-grid { display:grid; grid-template-columns:1fr 1fr; gap:18px; }
.package-grid { display:grid; grid-template-columns:150px minmax(0,1fr); gap:18px; }
.package-grid .el-input-number { width:100%; }
.lock-hint { margin-bottom:16px; }
.field-hint { display:block; line-height:1.5; color:var(--el-text-color-secondary); margin-top:6px; }
.sha-hint { width:100%; }
.sha-command { display:block; margin-top:4px; font-size:12px; overflow-wrap:anywhere; user-select:all; }
.enable-row { background:var(--el-fill-color-light); border-radius:8px; padding:14px 16px; display:flex; align-items:center; justify-content:space-between; }
.enable-row strong { font-size:13px; font-weight:500; }
.enable-row small { display:block; margin-top:6px; font-size:12px; color:var(--el-text-color-secondary); line-height:1.5; }
@media (max-width:600px) { .form-grid,.package-grid { grid-template-columns:1fr; gap:0; } }
</style>

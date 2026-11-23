<template>
  <div class="app-container arcsoft-page">
    <div class="page-heading"><div><h2>{{ $t('arcsoftApplication.title') }}</h2><p>{{ $t('arcsoftApplication.subtitle') }}</p></div><el-tag effect="plain">ArcSoft V5</el-tag></div>
    <el-tabs v-model="activeTab" class="license-tabs">
      <el-tab-pane :label="$t('arcsoftApplication.inventory')" name="stock" />
      <el-tab-pane :label="$t('arcsoftApplication.applications')" name="applications" />
    </el-tabs>
    <ApplicationPanel v-if="activeTab === 'applications'" @changed="refreshApplications" />
    <section v-show="activeTab === 'stock'">
    <el-form v-show="showSearch" ref="queryRef" :model="query" inline>
      <el-form-item :label="$t('device.deviceId')" prop="deviceId">
        <el-input
          v-model.trim="query.deviceId"
          :placeholder="$t('device.enterDeviceId')"
          clearable
          @keyup.enter="search"
        />
      </el-form-item>
      <el-form-item :label="$t('arcsoftApplication.application')" prop="applicationId">
        <el-select v-model="query.applicationId" clearable filterable class="application-select" :placeholder="$t('arcsoftApplication.allApplications')"><el-option v-for="app in applications" :key="app.id" :label="`${app.name} · ${app.channel}`" :value="app.id" /></el-select>
      </el-form-item>
      <el-form-item :label="$t('arcsoftManagement.sdkVersion')" prop="sdkVersion">
        <el-select v-model="query.sdkVersion" :placeholder="$t('views.pleaseSelect')" clearable class="version-select">
          <el-option label="V5" :value="V5" />
        </el-select>
      </el-form-item>
      <el-form-item :label="$t('device.arcSoftLicenseStatus')" prop="bound">
        <el-select v-model="query.bound" :placeholder="$t('views.pleaseSelect')" clearable class="version-select">
          <el-option :label="$t('device.arcSoftLicenseConfigured')" :value="true" />
          <el-option :label="$t('device.arcSoftLicenseUnconfigured')" :value="false" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="search">{{ $t('common.search') }}</el-button>
        <el-button icon="Refresh" @click="resetSearch">{{ $t('common.reset') }}</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button v-hasPermi="['health:arcsoftLicense:add']" type="primary" plain icon="Plus" @click="openEditor()">
          {{ $t('common.add') }}
        </el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button v-hasPermi="['health:arcsoftLicense:import']" type="info" plain icon="Upload" @click="importOpen = true">
          {{ $t('views.import') }}
        </el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button v-hasPermi="['health:arcsoftLicense:export']" type="warning" plain icon="Download" @click="exportList">
          {{ $t('common.export') }}
        </el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="loadList" />
    </el-row>

    <el-table v-loading="loading" :data="rows" row-key="id">
      <el-table-column :label="$t('arcsoftManagement.maskedKey')" min-width="150">
        <template #default="{ row }">{{ row.maskedKey }} · #{{ row.id }}</template>
      </el-table-column>
      <el-table-column :label="$t('arcsoftApplication.application')" min-width="180" show-overflow-tooltip><template #default="{ row }"><div class="application-name">{{ row.applicationName }}</div><small class="application-channel">{{ row.channel }}</small></template></el-table-column>
      <el-table-column :label="$t('device.arcSoftLicenseStatus')" width="106" align="center">
        <template #default="{ row }">
          <el-tag :type="row.deviceId ? 'success' : 'info'" effect="plain">
            {{ $t(row.deviceId ? 'device.arcSoftLicenseConfigured' : 'device.arcSoftLicenseUnconfigured') }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="$t('device.deviceId')" min-width="160" show-overflow-tooltip>
        <template #default="{ row }">{{ row.deviceId ?? '—' }}</template>
      </el-table-column>
      <el-table-column :label="$t('arcsoftManagement.deptName')" min-width="160" show-overflow-tooltip>
        <template #default="{ row }">{{ row.deptName ?? '—' }}</template>
      </el-table-column>
      <el-table-column :label="$t('arcsoftManagement.sdkVersion')" min-width="105" align="center">
        <template #default="{ row }"><el-tag effect="plain">V{{ row.sdkVersion }}</el-tag></template>
      </el-table-column>
      <el-table-column :label="$t('device.createTime')" prop="createTime" min-width="165" align="center" />
      <el-table-column :label="$t('device.updateTime')" prop="updateTime" min-width="165" align="center" />
      <el-table-column :label="$t('views.operation')" width="186" align="center" fixed="right">
        <template #default="{ row }">
          <el-button
            v-if="!row.deviceId && row.sdkVersion === V5"
            v-hasPermi="['health:arcsoftLicense:edit']"
            link type="primary" icon="Edit"
            @click="openEditor(row)"
          >{{ $t('common.edit') }}</el-button>
          <el-button v-if="!row.deviceId" v-hasPermi="['health:arcsoftLicense:remove']" link type="danger" icon="Delete" @click="remove(row)">
            {{ $t('common.delete') }}
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total > 0"
      v-model:page="query.pageNum"
      v-model:limit="query.pageSize"
      :total="total"
      @pagination="loadList"
    />

    <el-dialog
      v-model="editorOpen"
      :title="$t(editor.id ? 'arcsoftManagement.editTitle' : 'arcsoftManagement.addTitle')"
      width="min(520px, 94vw)"
      :close-on-click-modal="false"
      :show-close="!saving"
      :close-on-press-escape="!saving"
      @closed="editor.activeKey = ''"
    >
      <el-alert v-if="!editor.id && !enabledApplications.length" type="info" :closable="false" show-icon class="application-required"><template #title>{{ $t('arcsoftApplication.applicationHint') }} <el-button link type="primary" @click="editorOpen = false; activeTab = 'applications'">{{ $t('arcsoftApplication.add') }}</el-button></template></el-alert>
      <el-form ref="editorRef" :model="editor" :rules="rules" label-width="auto" @submit.prevent>
        <el-form-item :label="$t('arcsoftApplication.application')" prop="applicationId">
          <el-select v-model="editor.applicationId" :disabled="Boolean(editor.id)" filterable style="width:100%" :placeholder="$t('arcsoftApplication.selectApplication')"><el-option v-for="app in selectableApplications" :key="app.id" :label="`${app.name} · ${app.channel}`" :value="app.id" /></el-select>
        </el-form-item>
        <el-form-item :label="$t('arcsoftManagement.sdkVersion')">
          <el-tag effect="plain">V{{ editor.sdkVersion }}</el-tag>
        </el-form-item>
        <el-form-item :label="$t('device.arcSoftActiveKey')" prop="activeKey">
          <el-input
            v-model.trim="editor.activeKey"
            type="password"
            show-password
            autocomplete="new-password"
            maxlength="128"
            :placeholder="$t(editor.id ? 'arcsoftManagement.replacementKey' : 'arcsoftManagement.enterKey')"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button :disabled="saving" @click="editorOpen = false">{{ $t('common.cancel') }}</el-button>
        <el-button type="primary" :loading="saving" @click="save">{{ $t('views.confirm') }}</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="importOpen"
      :title="$t('arcsoftManagement.importTitle')"
      width="min(520px, 94vw)"
      :close-on-click-modal="false"
      :show-close="!importing"
      :close-on-press-escape="!importing"
      @closed="importFiles = []"
    >
      <el-form label-position="top"><el-form-item :label="$t('arcsoftApplication.application')" required><el-select v-model="importApplicationId" filterable style="width:100%" :disabled="importing" :placeholder="$t('arcsoftApplication.selectApplication')"><el-option v-for="app in enabledApplications" :key="app.id" :label="`${app.name} · ${app.channel}`" :value="app.id" /></el-select></el-form-item></el-form>
      <el-upload
        v-model:file-list="importFiles"
        drag
        accept=".xlsx,.xls"
        :auto-upload="false"
        :limit="1"
        :disabled="importing"
        :on-exceed="warnSingleFile"
      >
        <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
        <div class="el-upload__text">{{ $t('arcsoftManagement.selectFile') }}</div>
        <template #tip>
          <div class="import-tip">{{ $t('arcsoftManagement.importTip') }}</div>
          <el-link type="primary" @click="downloadTemplate">{{ $t('arcsoftManagement.template') }}</el-link>
        </template>
      </el-upload>
      <template #footer>
        <el-button :disabled="importing" @click="importOpen = false">{{ $t('common.cancel') }}</el-button>
        <el-button type="primary" :loading="importing" :disabled="!importFiles.length || !importApplicationId" @click="submitImport">
          {{ $t('views.import') }}
        </el-button>
      </template>
    </el-dialog>
    </section>
  </div>
</template>

<script setup name="ArcSoftLicense">
import { computed, getCurrentInstance, nextTick, onActivated, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import ApplicationPanel from './ApplicationPanel.vue'
import { listApplications } from '@/api/health/arcsoftApplication'
import { UploadFilled } from '@element-plus/icons-vue'
import {
  arcSoftLicenseUrl, createLicense, deleteLicense, importLicenses, listLicenses, updateLicense
} from '@/api/health/arcsoftLicenseManagement'

const activeTab = ref('stock')
const applications = ref([])
const enabledApplications = computed(() => applications.value.filter(app => app.enabled))
const selectableApplications = computed(() => applications.value.filter(app => app.enabled || app.id === editor.applicationId))
async function loadApplications() { try { applications.value = (await listApplications()).data } catch { /* 请求工具展示错误。 */ } }
function refreshApplications() { loadApplications(); loadList() }
const importApplicationId = ref(null)
const V5 = 5
const MAX_FILE_BYTES = 5 * 1024 * 1024
const { proxy } = getCurrentInstance()
const { t } = useI18n()
const queryRef = ref()
const query = reactive({ pageNum: 1, pageSize: 10, deviceId: '', applicationId: null, sdkVersion: null, bound: null })
const showSearch = ref(true)
const loading = ref(false)
const rows = ref([])
const total = ref(0)
let listRequest = 0

const editorRef = ref()
const editorOpen = ref(false)
const saving = ref(false)
const editor = reactive({ id: null, applicationId: null, sdkVersion: V5, activeKey: '' })
const rules = computed(() => ({
  applicationId: [{ required: true, message: t('arcsoftApplication.selectApplication'), trigger: 'change' }],
  activeKey: [{ required: true, pattern: /^[A-Za-z0-9-]{1,128}$/, message: t('arcsoftManagement.invalidKey'), trigger: 'blur' }]
}))

const importOpen = ref(false)
const importFiles = ref([])
const importing = ref(false)

async function loadList() {
  const requestId = ++listRequest
  loading.value = true
  try {
    const response = await listLicenses({ ...query })
    if (requestId === listRequest) {
      rows.value = response.rows
      total.value = response.total
    }
  } catch {
    // 请求工具会展示接口错误。
  } finally {
    if (requestId === listRequest) loading.value = false
  }
}

function search() {
  query.pageNum = 1
  loadList()
}

function resetSearch() {
  queryRef.value.resetFields()
  search()
}

function openEditor(row) {
  Object.assign(editor, {
    id: row?.id ?? null,
    applicationId: row?.applicationId ?? null,
    sdkVersion: row?.sdkVersion ?? V5,
    activeKey: ''
  })
  editorOpen.value = true
  nextTick(() => editorRef.value?.clearValidate())
}

async function save() {
  if (saving.value) return
  saving.value = true
  try {
    if (!await editorRef.value.validate()) return
    const { id, applicationId, activeKey } = editor
    if (id) {
      await updateLicense(id, activeKey)
    } else {
      await createLicense({ applicationId, activeKey })
      query.pageNum = 1
    }
    proxy.$modal.msgSuccess(t(id ? 'views.editSuccess' : 'views.addSuccess'))
    editorOpen.value = false
    loadList()
  } catch {
    // 校验错误和接口错误由表单及请求工具展示。
  } finally {
    saving.value = false
  }
}

async function remove(row) {
  try {
    await proxy.$modal.confirm(t('arcsoftManagement.removeConfirm', { key: row.maskedKey, version: row.sdkVersion }))
    await deleteLicense(row.id)
    if (rows.value.length === 1 && query.pageNum > 1) query.pageNum--
    proxy.$modal.msgSuccess(t('views.deleteSuccess'))
    loadList()
  } catch {
    // 取消确认或接口已展示错误。
  }
}

function exportList() {
  const { deviceId, sdkVersion, bound, applicationId } = query
  proxy.download(arcSoftLicenseUrl + '/export', { deviceId, sdkVersion, bound, applicationId }, t('arcsoftManagement.exportFile'))
}

function downloadTemplate() {
  proxy.download(arcSoftLicenseUrl + '/importTemplate', {}, t('arcsoftManagement.templateFile'))
}

function warnSingleFile() {
  proxy.$modal.msgWarning(t('arcsoftManagement.singleFile'))
}

async function submitImport() {
  if (importing.value) return
  const file = importFiles.value[0]?.raw
  if (!file || !/\.(xls|xlsx)$/i.test(file.name) || file.size === 0 || file.size > MAX_FILE_BYTES) {
    proxy.$modal.msgError(t('arcsoftManagement.invalidFile'))
    return
  }
  importing.value = true
  try {
    if (!importApplicationId.value) return
    const response = await importLicenses(file, importApplicationId.value)
    proxy.$modal.msgSuccess(response.msg)
    importOpen.value = false
    search()
  } catch {
    // 保留选中的文件，方便重试。
  } finally {
    importing.value = false
  }
}

let firstActivation = true
onActivated(() => {
  if (firstActivation) {
    firstActivation = false
    return
  }
  loadList()
})
loadList()
loadApplications()
</script>

<style scoped>
.page-heading { display:flex; align-items:center; justify-content:space-between; padding:0 0 12px; }
.page-heading h2 { font-size:20px; color:var(--el-text-color-primary); margin:0 0 8px; }
.page-heading p { margin:0; color:var(--el-text-color-secondary); font-size:13px; line-height:1.6; }
.license-tabs { margin-bottom:14px; }
.application-required { margin-bottom:18px; }
.application-select { width:220px; }
.application-name { font-weight:500; }
.application-channel { color:var(--el-text-color-secondary); font-size:12px; }

.version-select {
  width: 138px;
}

.import-tip {
  margin: 12px 0 8px;
  color: var(--el-text-color-secondary);
  line-height: 1.6;
}
</style>

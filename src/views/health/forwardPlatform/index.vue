<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="88px">
      <el-form-item :label="$t('forwardPlatform.platformName')" prop="platformName">
        <el-input
          v-model="queryParams.platformName"
          :placeholder="$t('forwardPlatform.platformNamePlaceholder')"
          clearable
          style="width: 180px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item :label="$t('forwardPlatform.authType')" prop="authType">
        <el-select v-model="queryParams.authType" :placeholder="$t('forwardPlatform.authType')" clearable style="width: 180px">
          <el-option v-for="item in authTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item :label="$t('common.status')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="$t('common.status')" clearable style="width: 120px">
          <el-option :label="$t('forwardPlatform.statusEnabled')" :value="0" />
          <el-option :label="$t('forwardPlatform.statusDisabled')" :value="1" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">{{ $t('common.search') }}</el-button>
        <el-button icon="Refresh" @click="resetQuery">{{ $t('common.reset') }}</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="Plus"
          @click="handleAdd"
          v-hasPermi="['health:forwardPlatform:add']"
        >{{ $t('common.add') }}</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="Delete"
          :disabled="multiple"
          @click="handleDelete"
          v-hasPermi="['health:forwardPlatform:remove']"
        >{{ $t('common.delete') }}</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" />
    </el-row>

    <el-table v-loading="loading" :data="platformList" border @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="50" align="center" />
      <el-table-column :label="$t('forwardPlatform.platformName')" prop="platformName" min-width="140" show-overflow-tooltip />
      <el-table-column :label="$t('forwardPlatform.authType')" prop="authType" width="180" align="center">
        <template #default="scope">
          <el-tag size="small" :type="getAuthTagType(scope.row.authType)">
            {{ getAuthLabel(scope.row.authType) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="$t('forwardPlatform.payloadAdapter')" prop="payloadAdapter" width="150" align="center">
        <template #default="scope">
          <el-tag size="small" type="info">{{ getAdapterLabel(scope.row.payloadAdapter) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="$t('forwardPlatform.supportedCheckTypes')" prop="supportedCheckTypes" min-width="150" align="center">
        <template #default="scope">
          <span v-if="!scope.row.supportedCheckTypes">{{ $t('forwardPlatform.allCheckTypes') }}</span>
          <template v-else>
            <el-tag
              v-for="item in scope.row.supportedCheckTypes.split(',')"
              :key="item"
              size="small"
              style="margin: 2px"
            >{{ item.trim() }}</el-tag>
          </template>
        </template>
      </el-table-column>
      <el-table-column :label="$t('forwardPlatform.forwardUrl')" prop="forwardUrl" min-width="220" show-overflow-tooltip />
      <el-table-column :label="$t('common.status')" prop="status" width="90" align="center">
        <template #default="scope">
          <el-tag :type="scope.row.status === 0 ? 'success' : 'danger'" size="small">
            {{ scope.row.status === 0 ? $t('forwardPlatform.statusEnabled') : $t('forwardPlatform.statusDisabled') }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="$t('views.operation')" align="center" width="210" fixed="right">
        <template #default="scope">
          <el-button
            link
            type="success"
            icon="Connection"
            :loading="testingId === scope.row.id"
            @click="handleTestAuth(scope.row)"
            v-hasPermi="['health:forwardPlatform:query']"
          >{{ $t('forwardPlatform.testAuth') }}</el-button>
          <el-button
            link
            type="primary"
            icon="Edit"
            @click="handleUpdate(scope.row)"
            v-hasPermi="['health:forwardPlatform:edit']"
          >{{ $t('common.edit') }}</el-button>
          <el-button
            link
            type="danger"
            icon="Delete"
            @click="handleDelete(scope.row)"
            v-hasPermi="['health:forwardPlatform:remove']"
          >{{ $t('common.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 新增/修改转发平台弹窗 -->
    <el-dialog :title="title" v-model="open" width="660px" append-to-body>
      <el-form ref="platformRef" :model="form" :rules="rules" label-width="120px">
        <el-form-item :label="$t('forwardPlatform.platformName')" prop="platformName">
          <el-input v-model="form.platformName" :placeholder="$t('forwardPlatform.platformNamePlaceholder')" />
        </el-form-item>

        <el-form-item :label="$t('forwardPlatform.forwardUrl')" prop="forwardUrl">
          <el-input v-model="form.forwardUrl" :placeholder="$t('forwardPlatform.forwardUrlPlaceholder')" />
        </el-form-item>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item :label="$t('forwardPlatform.authType')" prop="authType">
              <el-select v-model="form.authType" style="width: 100%">
                <el-option v-for="item in authTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('forwardPlatform.payloadAdapter')" prop="payloadAdapter">
              <el-select v-model="form.payloadAdapter" style="width: 100%">
                <el-option v-for="item in payloadAdapterOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- OAuth2 client_credentials 动态配置区 -->
        <template v-if="form.authType === 'OAUTH2_CLIENT_CREDENTIALS'">
          <el-divider content-position="left">{{ $t('forwardPlatform.oauth2ConfigTitle') }}</el-divider>
          <el-form-item :label="$t('forwardPlatform.tokenUrl')" prop="oauth2.tokenUrl">
            <el-input v-model="form.oauth2.tokenUrl" placeholder="https://oauth2.example.com/realms/.../token" />
          </el-form-item>
          <el-row :gutter="16">
            <el-col :span="12">
              <el-form-item label="Client ID" prop="oauth2.clientId">
                <el-input v-model="form.oauth2.clientId" placeholder="client_id" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="Client Secret" prop="oauth2.clientSecret">
                <el-input
                  v-model="form.oauth2.clientSecret"
                  type="password"
                  show-password
                  :placeholder="form.id ? $t('forwardPlatform.secretKeepHint') : 'client_secret'"
                />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="16">
            <el-col :span="12">
              <el-form-item label="Scope">
                <el-input v-model="form.oauth2.scope" :placeholder="$t('forwardPlatform.optional')" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('forwardPlatform.refreshAheadSeconds')">
                <el-input-number v-model="form.oauth2.refreshAheadSeconds" :min="10" :max="3600" style="width: 100%" />
              </el-form-item>
            </el-col>
          </el-row>
        </template>

        <!-- API_KEY 动态配置区 -->
        <template v-else-if="form.authType === 'API_KEY'">
          <el-divider content-position="left">{{ $t('forwardPlatform.apiKeyConfigTitle') }}</el-divider>
          <el-row :gutter="16">
            <el-col :span="12">
              <el-form-item label="Header Name" prop="apiKeyCfg.headerName">
                <el-input v-model="form.apiKeyCfg.headerName" placeholder="X-API-Key" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="Prefix">
                <el-input v-model="form.apiKeyCfg.prefix" placeholder="Bearer (可选)" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-form-item label="API Key" prop="apiKeyCfg.apiKey">
            <el-input
              v-model="form.apiKeyCfg.apiKey"
              type="password"
              show-password
              :placeholder="form.id ? $t('forwardPlatform.secretKeepHint') : 'apiKey'"
            />
          </el-form-item>
        </template>

        <el-divider />

        <el-form-item :label="$t('forwardPlatform.supportedCheckTypes')">
          <el-select
            v-model="form.supportedCheckTypeList"
            multiple
            clearable
            filterable
            style="width: 100%"
            :placeholder="$t('forwardPlatform.supportedCheckTypesPlaceholder')"
          >
            <el-option
              v-for="dict in sys_health_check_type"
              :key="dict.value"
              :label="`${dict.label} (${dict.value})`"
              :value="dict.value"
            />
          </el-select>
        </el-form-item>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item :label="$t('common.status')" prop="status">
              <el-radio-group v-model="form.status">
                <el-radio :value="0">{{ $t('forwardPlatform.statusEnabled') }}</el-radio>
                <el-radio :value="1">{{ $t('forwardPlatform.statusDisabled') }}</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item :label="$t('device.remark')" prop="remark">
          <el-input v-model="form.remark" type="textarea" :rows="2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" :loading="submitting" @click="submitForm">{{ $t('checkups.form.confirm') }}</el-button>
          <el-button @click="cancel">{{ $t('common.cancel') }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="ForwardPlatform">
import {
  listForwardPlatform,
  getForwardPlatform,
  addForwardPlatform,
  updateForwardPlatform,
  delForwardPlatform,
  testForwardPlatformAuth
} from '@/api/health/forwardPlatform'
import i18n from '@/language'

const { proxy } = getCurrentInstance()
const { sys_health_check_type } = proxy.useDict('sys_health_check_type')

const platformList = ref([])
const open = ref(false)
const loading = ref(true)
const showSearch = ref(true)
const ids = ref([])
const multiple = ref(true)
const total = ref(0)
const title = ref('')
const submitting = ref(false)
const testingId = ref(null)

const authTypeOptions = computed(() => [
  { value: 'OAUTH2_CLIENT_CREDENTIALS', label: 'OAuth2 (Client Credentials)' },
  { value: 'RSA_SIGN', label: i18n.global.t('forwardPlatform.authRsaSign') },
  { value: 'API_KEY', label: 'API Key (Header)' }
])

const payloadAdapterOptions = computed(() => [
  { value: 'DEFAULT', label: i18n.global.t('forwardPlatform.adapterDefault') },
  { value: 'LVCHENG_SOILT', label: i18n.global.t('forwardPlatform.adapterLvcheng') }
])

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  platformName: null,
  platformCode: null,
  authType: null,
  status: null
})

function createDefaultForm() {
  return {
    id: null,
    platformName: '',
    forwardUrl: '',
    authType: 'OAUTH2_CLIENT_CREDENTIALS',
    payloadAdapter: 'LVCHENG_SOILT',
    supportedCheckTypeList: [],
    status: 0,
    remark: '',
    oauth2: {
      tokenUrl: '',
      clientId: '',
      clientSecret: '',
      scope: '',
      refreshAheadSeconds: 60
    },
    apiKeyCfg: {
      headerName: 'X-API-Key',
      apiKey: '',
      prefix: ''
    }
  }
}

const form = ref(createDefaultForm())

const rules = {
  platformName: [{ required: true, message: '平台名称不能为空', trigger: 'blur' }],
  forwardUrl: [{ required: true, message: '默认上报地址不能为空', trigger: 'blur' }],
  authType: [{ required: true, message: '鉴权方式不能为空', trigger: 'change' }],
  payloadAdapter: [{ required: true, message: '报文适配器不能为空', trigger: 'change' }]
}

function getAuthLabel(authType) {
  const found = authTypeOptions.value.find(item => item.value === authType)
  return found ? found.label : authType
}

function getAuthTagType(authType) {
  if (authType === 'OAUTH2_CLIENT_CREDENTIALS') return 'primary'
  if (authType === 'API_KEY') return 'warning'
  return 'info'
}

function getAdapterLabel(adapter) {
  const found = payloadAdapterOptions.value.find(item => item.value === adapter)
  return found ? found.label : adapter
}

function getList() {
  loading.value = true
  listForwardPlatform(queryParams.value).then(res => {
    platformList.value = res.rows || []
    total.value = res.total || 0
  }).finally(() => {
    loading.value = false
  })
}

function handleQuery() {
  queryParams.value.pageNum = 1
  getList()
}

function resetQuery() {
  proxy.resetForm('queryRef')
  handleQuery()
}

function handleSelectionChange(selection) {
  ids.value = selection.map(item => item.id)
  multiple.value = !selection.length
}

function reset() {
  form.value = createDefaultForm()
  proxy.resetForm('platformRef')
}

function handleAdd() {
  reset()
  open.value = true
  title.value = i18n.global.t('forwardPlatform.addTitle')
}

function handleUpdate(row) {
  reset()
  getForwardPlatform(row.id).then(res => {
    const data = res.data || {}
    const next = createDefaultForm()
    next.id = data.id
    next.platformName = data.platformName || ''
    next.forwardUrl = data.forwardUrl || ''
    next.authType = data.authType || 'RSA_SIGN'
    next.payloadAdapter = data.payloadAdapter || 'DEFAULT'
    next.supportedCheckTypeList = data.supportedCheckTypes
      ? data.supportedCheckTypes.split(',').map(s => s.trim()).filter(Boolean)
      : []
    next.status = data.status != null ? data.status : 0
    next.remark = data.remark || ''

    if (data.authConfig) {
      try {
        const cfg = JSON.parse(data.authConfig)
        if (next.authType === 'OAUTH2_CLIENT_CREDENTIALS') {
          next.oauth2 = {
            tokenUrl: cfg.tokenUrl || '',
            clientId: cfg.clientId || '',
            clientSecret: cfg.clientSecret || '',
            scope: cfg.scope || '',
            refreshAheadSeconds: cfg.refreshAheadSeconds || 60
          }
        } else if (next.authType === 'API_KEY') {
          next.apiKeyCfg = {
            headerName: cfg.headerName || 'X-API-Key',
            apiKey: cfg.apiKey || '',
            prefix: cfg.prefix || ''
          }
        }
      } catch {
        // ignore invalid json
      }
    }
    form.value = next
    open.value = true
    title.value = i18n.global.t('forwardPlatform.editTitle')
  })
}

function buildAuthConfigJson() {
  if (form.value.authType === 'OAUTH2_CLIENT_CREDENTIALS') {
    const o = form.value.oauth2
    if (!o.tokenUrl || !o.clientId || (!form.value.id && !o.clientSecret)) {
      proxy.$modal.msgError(i18n.global.t('forwardPlatform.oauth2Required'))
      return null
    }
    return JSON.stringify({
      tokenUrl: o.tokenUrl.trim(),
      clientId: o.clientId.trim(),
      clientSecret: (o.clientSecret || '').trim(),
      scope: (o.scope || '').trim(),
      refreshAheadSeconds: o.refreshAheadSeconds || 60
    })
  }
  if (form.value.authType === 'API_KEY') {
    const a = form.value.apiKeyCfg
    if (!a.headerName || (!form.value.id && !a.apiKey)) {
      proxy.$modal.msgError(i18n.global.t('forwardPlatform.apiKeyRequired'))
      return null
    }
    return JSON.stringify({
      headerName: a.headerName.trim(),
      apiKey: (a.apiKey || '').trim(),
      prefix: (a.prefix || '').trim()
    })
  }
  return ''
}

function submitForm() {
  proxy.$refs['platformRef'].validate(valid => {
    if (!valid) return
    const authConfig = buildAuthConfigJson()
    if (authConfig === null) return

    const payload = {
      id: form.value.id,
      platformName: form.value.platformName,
      forwardUrl: form.value.forwardUrl,
      authType: form.value.authType,
      authConfig: authConfig,
      payloadAdapter: form.value.payloadAdapter,
      supportedCheckTypes: (form.value.supportedCheckTypeList || []).join(','),
      status: form.value.status,
      remark: form.value.remark
    }

    submitting.value = true
    const req = payload.id != null ? updateForwardPlatform(payload) : addForwardPlatform(payload)
    req.then(() => {
      proxy.$modal.msgSuccess(payload.id != null ? i18n.global.t('device.editSuccess') : i18n.global.t('device.addSuccess'))
      open.value = false
      getList()
    }).finally(() => {
      submitting.value = false
    })
  })
}

function handleDelete(row) {
  const targetIds = row?.id ? [row.id] : ids.value
  if (!targetIds || !targetIds.length) return
  proxy.$modal.confirm(i18n.global.t('forwardPlatform.deleteConfirm')).then(() => {
    return delForwardPlatform(targetIds.join(','))
  }).then(() => {
    getList()
    proxy.$modal.msgSuccess(i18n.global.t('common.deleteSuccess') || '删除成功')
  }).catch(() => {})
}

function handleTestAuth(row) {
  testingId.value = row.id
  testForwardPlatformAuth(row.id).then(res => {
    const info = res.data || {}
    const msg = info.expiresIn
      ? `${info.message || '鉴权成功'} (expires_in: ${info.expiresIn}s)`
      : (info.message || '鉴权成功')
    proxy.$modal.msgSuccess(msg)
  }).finally(() => {
    testingId.value = null
  })
}

function cancel() {
  open.value = false
  reset()
}

getList()
</script>

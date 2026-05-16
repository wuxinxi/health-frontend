<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" :label-width="queryLabelWidth" class="ai-model-query">
      <el-form-item :label="$t('aiModel.modelCode')" prop="modelCode">
        <el-input v-model="queryParams.modelCode" :placeholder="$t('aiModel.enterModelCode')" clearable @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item :label="$t('aiModel.modelName')" prop="modelName">
        <el-input v-model="queryParams.modelName" :placeholder="$t('aiModel.enterModelName')" clearable @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item :label="$t('aiModel.provider')" prop="provider">
        <el-input v-model="queryParams.provider" :placeholder="$t('aiModel.providerPlaceholder')" clearable @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">{{ $t('common.search') }}</el-button>
        <el-button icon="Refresh" @click="resetQuery">{{ $t('common.reset') }}</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['health:model:add']">{{ $t('aiModel.addModel') }}</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate" v-hasPermi="['health:model:edit']">{{ $t('common.edit') }}</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete" v-hasPermi="['health:model:remove']">{{ $t('common.delete') }}</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['health:model:export']">{{ $t('common.export') }}</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="modelList" @selection-change="handleSelectionChange" @sort-change="handleSortChange" border class="ai-model-table">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column :label="$t('aiModel.model')" align="left" >
        <template #default="scope">
          <div class="model-info-wrapper">
            <div class="model-icon">
              <el-icon><Cpu /></el-icon>
            </div>
            <div class="model-main">
              <div class="model-name">{{ scope.row.modelName || "-" }}</div>
              <div class="model-code">
                <span>{{ scope.row.modelCode || "-" }}</span>
              </div>
            </div>
          </div>
        </template>
      </el-table-column>
      <el-table-column :label="$t('aiModel.vendor')" align="center" prop="provider" >
        <template #default="scope">
          <el-tag :type="getProviderTagType(scope.row.provider)" size="small" effect="light">
            {{ scope.row.provider || $t('aiModel.notSet') }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="$t('aiModel.inputModalities')" align="center">
        <template #default="scope">
          <div class="modality-tags">
            <el-tag
              v-for="item in parseModalities(scope.row.inputModalities)"
              :key="item"
              :type="getModalityType(item)"
              size="small"
              effect="light"
            >
              {{ getModalityLabel(item) }}
            </el-tag>
            <el-text v-if="!parseModalities(scope.row.inputModalities).length" type="info" size="small">{{ $t('aiModel.notSet') }}</el-text>
          </div>
        </template>
      </el-table-column>
      <el-table-column :label="$t('aiModel.streaming')" align="center">
        <template #default="scope">
          <el-tag :type="scope.row.streamSupport === 'Y' ? 'success' : 'info'" size="small">
            {{ scope.row.streamSupport === "Y" ? $t('aiModel.supported') : $t('aiModel.unsupported') }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="$t('aiModel.pricePerMillionToken')" align="center" prop="inputPrice" sortable="custom">
        <template #default="scope">
          <div class="price-metrics">
            <div class="price-metric">
              <span class="price-label">{{ $t('aiModel.input') }}</span>
              <span class="price-value">{{ formatPrice(scope.row.inputPrice) }}</span>
            </div>
            <div class="price-divider"></div>
            <div class="price-metric price-metric--output">
              <span class="price-label">{{ $t('aiModel.output') }}</span>
              <span class="price-value">{{ formatPrice(scope.row.outputPrice) }}</span>
            </div>
          </div>
        </template>
      </el-table-column>

      <el-table-column :label="$t('common.status')" align="center" prop="status">
        <template #default="scope">
          <el-tag :type="scope.row.status === '0' ? 'success' : 'danger'" size="small">
            {{ scope.row.status === "0" ? $t('aiModel.enabled') : $t('aiModel.disabled') }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="$t('views.operation')" align="center" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['health:model:edit']">{{ $t('common.edit') }}</el-button>
          <el-button link type="danger" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['health:model:remove']">{{ $t('common.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    
    <pagination v-show="total>0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />

    <el-dialog
      :title="title"
      v-model="open"
      width="780px"
      top="8vh"
      append-to-body
      class="ai-model-dialog"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <el-form ref="modelRef" :model="form" :rules="rules" label-width="132px" class="ai-model-form">
        <div class="form-section">
          <div class="section-title">
            <el-icon><InfoFilled /></el-icon>
            <span>{{ $t('aiModel.basicInfo') }}</span>
          </div>
          <el-row :gutter="24" class="capability-row">
            <el-col :xs="24" :sm="12">
              <el-form-item :label="$t('aiModel.modelCode')" prop="modelCode">
                <el-input v-model.trim="form.modelCode" :placeholder="$t('aiModel.modelCodePlaceholder')">
                  <template #prefix><el-icon><Postcard /></el-icon></template>
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :xs="24" :sm="12">
              <el-form-item :label="$t('aiModel.modelName')" prop="modelName">
                <el-input v-model.trim="form.modelName" :placeholder="$t('aiModel.modelNamePlaceholder')">
                  <template #prefix><el-icon><Cpu /></el-icon></template>
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :xs="24" :sm="12">
              <el-form-item :label="$t('aiModel.provider')" prop="provider">
                <el-input v-model.trim="form.provider" :placeholder="$t('aiModel.providerPlaceholder')">
                  <template #prefix><el-icon><OfficeBuilding /></el-icon></template>
                </el-input>
              </el-form-item>
            </el-col>

          </el-row>
        </div>

        <div class="form-section">
          <div class="section-title">
            <el-icon><Connection /></el-icon>
            <span>{{ $t('aiModel.capabilityAndPrice') }}</span>
          </div>
          <el-row :gutter="24">
            <el-col :span="24">
              <el-form-item :label="$t('aiModel.inputModalities')" prop="inputModalities">
                <el-select
                  v-model="modalitiesDraft"
                  multiple
                  filterable
                  allow-create
                  default-first-option
                  :placeholder="$t('aiModel.selectOrEnterModalities')"
                  style="width: 100%"
                >
                  <el-option :label="$t('aiModel.textOption')" value="text" />
                  <el-option :label="$t('aiModel.imageOption')" value="image" />
                  <el-option :label="$t('aiModel.audioOption')" value="audio" />
                  <el-option :label="$t('aiModel.videoOption')" value="video" />
                  <el-option :label="$t('aiModel.fileOption')" value="file" />
                </el-select>
                <el-text class="form-tip" type="info" size="small">{{ $t('aiModel.modalitiesSaveTip') }}</el-text>
              </el-form-item>
            </el-col>
            <el-col :xs="24" :sm="8">
              <el-form-item :label="$t('aiModel.streaming')">
                <el-radio-group v-model="form.streamSupport">
                  <el-radio label="Y">{{ $t('aiModel.supported') }}</el-radio>
                  <el-radio label="N">{{ $t('aiModel.unsupported') }}</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :xs="24" :sm="8">
              <el-form-item :label="$t('aiModel.inputPrice')" label-width="86px" class="price-form-item">
                <div class="price-editor">
                  <el-input-number v-model="form.inputPrice" :min="0" :precision="4" :step="0.01" controls-position="right" class="price-input" />
                  <span class="price-unit">{{ $t('aiModel.yuanPerMillionToken') }}</span>
                </div>
              </el-form-item>
            </el-col>
            <el-col :xs="24" :sm="8">
              <el-form-item :label="$t('aiModel.outputPrice')" label-width="86px" class="price-form-item">
                <div class="price-editor">
                  <el-input-number v-model="form.outputPrice" :min="0" :precision="4" :step="0.01" controls-position="right" class="price-input" />
                  <span class="price-unit">{{ $t('aiModel.yuanPerMillionToken') }}</span>
                </div>
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <div class="form-section">
          <div class="section-title">
            <el-icon><Document /></el-icon>
            <span>{{ $t('aiModel.statusAndRemark') }}</span>
          </div>
          <el-row :gutter="24">
            <el-col :xs="24" :sm="12">
              <el-form-item :label="$t('aiModel.modelStatus')">
                <el-radio-group v-model="form.status">
                  <el-radio label="0">{{ $t('aiModel.enabled') }}</el-radio>
                  <el-radio label="1">{{ $t('aiModel.disabled') }}</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item :label="$t('aiModel.remark')" prop="remark">
                <el-input v-model="form.remark" type="textarea" :rows="3" :placeholder="$t('aiModel.remarkPlaceholder')" />
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </el-form>
      <template #footer>
        <div class="dialog-footer model-dialog-footer">
          <el-button @click="cancel" size="large">
            <el-icon><Close /></el-icon> {{ $t('common.cancel') }}
          </el-button>
          <el-button type="primary" @click="submitForm" size="large">
            <el-icon><Check /></el-icon> {{ $t('aiModel.saveModel') }}
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Model">
import { listModel, getModel, delModel, addModel, updateModel } from "@/api/health/ai/model";
import i18n from "@/language";
import { useI18n } from "vue-i18n";

import { Check, Close, Connection, Cpu, Document, InfoFilled, OfficeBuilding, Postcard } from "@element-plus/icons-vue";

const { proxy } = getCurrentInstance();

const modelList = ref([]);
const open = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const title = ref("");
const modalitiesDraft = ref([]);

const { locale } = useI18n();

const data = reactive({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    modelCode: null,
    modelName: null,
    provider: null,
  },
  rules: {}
});

const { queryParams, form } = toRefs(data);
const queryLabelWidth = computed(() => locale.value === "zh_CN" ? "86px" : "110px");
const formLabelWidth = computed(() => locale.value === "zh_CN" ? "110px" : "150px");
const rules = computed(() => ({
  modelCode: [{ required: true, message: i18n.global.t("aiModel.modelCodeRequired"), trigger: "blur" }],
  modelName: [{ required: true, message: i18n.global.t("aiModel.modelNameRequired"), trigger: "blur" }],
  provider: [{ required: true, message: i18n.global.t("aiModel.providerRequired"), trigger: "blur" }],
}));

function getList() {
  loading.value = true;
  listModel(queryParams.value).then(response => {
    modelList.value = response.rows;
    total.value = response.total;
    loading.value = false;
  });
}

function parseModalities(value) {
  if (!value) {
    return [];
  }
  return String(value).split(",").map(item => item.trim()).filter(Boolean);
}

function syncModalitiesDraft(value) {
  modalitiesDraft.value = parseModalities(value);
}

function getModalityLabel(value) {
  const map = {
    text: i18n.global.t("aiModel.text"),
    image: i18n.global.t("aiModel.image"),
    audio: i18n.global.t("aiModel.audio"),
    video: i18n.global.t("aiModel.video"),
    file: i18n.global.t("aiModel.file")
  };
  return map[value] || value;
}

function getModalityType(value) {
  const map = {
    text: "primary",
    image: "success",
    audio: "warning",
    video: "danger",
    file: "info"
  };
  return map[value] || "info";
}

function getProviderTagType(provider) {
  const text = String(provider || "").toLowerCase();
  if (text.includes("openai")) {
    return "success";
  }
  if (text.includes("阿里") || text.includes("aliyun") || text.includes("dashscope")) {
    return "primary";
  }
  if (text.includes("anthropic") || text.includes("claude")) {
    return "warning";
  }
  return "info";
}

function formatPrice(value) {
  if (value === null || value === undefined || value === "") {
    return "-";
  }
  return `${i18n.global.t("aiModel.currencySymbol")}${Number(value).toLocaleString(undefined, { minimumFractionDigits: 4, maximumFractionDigits: 4 })}`;
}

function cancel() {
  open.value = false;
  reset();
}

function reset() {
  form.value = {
    id: null,
    modelCode: null,
    modelName: null,
    provider: null,
    inputModalities: "text",
    streamSupport: "Y",
    inputPrice: 0,
    outputPrice: 0,
    status: "0",
    remark: null,
    createBy: null,
    createTime: null,
    updateTime: null
  };
  syncModalitiesDraft(form.value.inputModalities);
  proxy.resetForm("modelRef");
}

function normalizeFormBeforeSubmit() {
  form.value.inputModalities = modalitiesDraft.value.join(",");
}

function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

function resetQuery() {
  proxy.resetForm("queryRef");
  handleQuery();
}

function handleSelectionChange(selection) {
  ids.value = selection.map(item => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
}

function handleAdd() {
  reset();
  open.value = true;
  title.value = i18n.global.t("aiModel.addTitle");
}

function handleUpdate(row) {
  reset();
  const _id = row.id || ids.value;
  getModel(_id).then(response => {
    form.value = response.data;
    syncModalitiesDraft(form.value.inputModalities);
    open.value = true;
    title.value = i18n.global.t("aiModel.editTitle");
  });
}

function submitForm() {
  normalizeFormBeforeSubmit();
  proxy.$refs["modelRef"].validate(valid => {
    if (valid) {
      if (form.value.id != null) {
        updateModel(form.value).then(() => {
          proxy.$modal.msgSuccess(i18n.global.t("views.editSuccess"));
          open.value = false;
          getList();
        });
      } else {
        addModel(form.value).then(() => {
          proxy.$modal.msgSuccess(i18n.global.t("views.addSuccess"));
          open.value = false;
          getList();
        });
      }
    }
  });
}

function handleDelete(row) {
  const _ids = row.id || ids.value;
  proxy.$modal.confirm(i18n.global.t("aiModel.deleteConfirm", { id: _ids })).then(() => {
    return delModel(_ids);
  }).then(() => {
    getList();
    proxy.$modal.msgSuccess(i18n.global.t("views.deleteSuccess"));
  }).catch(() => {});
}

function handleSortChange({ prop, order }) {
  queryParams.value.orderByColumn = prop;
  queryParams.value.isAsc = order;
  handleQuery();
}

function handleExport() {
  proxy.download("health/model/export", {
    ...queryParams.value
  }, `model_${new Date().getTime()}.xlsx`);
}

getList();
</script>

<style lang="scss">
.ai-model-query :deep(.el-form-item__label),
.ai-model-form :deep(.el-form-item__label) {
  white-space: nowrap;
}

.model-info-wrapper {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  padding: 4px 0;
}

.model-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  border-radius: 8px;
  background: linear-gradient(135deg, #f0f7ff 0%, #e1efff 100%);
  color: #409eff;
  font-size: 20px;
  border: 1px solid #d9ecff;
}

.model-main {
  flex: 1;
  min-width: 0;
}

.model-name {
  color: #303133;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.4;
}

.model-code {
  display: inline-flex;
  align-items: center;
  max-width: 100%;
  margin-top: 6px;
  padding: 1px 7px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  background: #fafbfc;
  color: #5f6673;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
  font-size: 12px;
  line-height: 19px;

  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}



.modality-tags {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
}

.ai-model-table {
  --el-table-header-bg-color: #f7f9fc;
  --el-table-row-hover-bg-color: #f8fbff;

  .el-table__cell {
    padding: 14px 0;
  }

  .el-table__header th {
    color: #4f5b70;
    font-weight: 600;
  }
}

.price-metrics {
  display: inline-flex;
  align-items: stretch;
  min-width: 188px;
  border: 1px solid #edf0f5;
  border-radius: 7px;
  background: linear-gradient(180deg, #ffffff 0%, #fafcff 100%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.85);
}

.price-metric {
  display: flex;
  flex: 1;
  min-width: 92px;
  padding: 7px 12px 8px;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  text-align: left;

  .price-label {
    display: block;
    margin-bottom: 3px;
    color: #9aa3b2;
    font-size: 12px;
    line-height: 1.05;
  }

  .price-value {
    display: block;
    color: #2f3542;
    font-size: 13px;
    font-weight: 650;
    line-height: 1.2;
    white-space: nowrap;
  }
}

.price-metric--output {
  background: linear-gradient(180deg, rgba(253, 246, 236, 0.68) 0%, rgba(255, 251, 244, 0.92) 100%);
}

.price-divider {
  width: 1px;
  margin: 8px 0;
  background: #edf0f5;
}

.ai-model-dialog .el-dialog {
  width: min(780px, 92vw) !important;
  border-radius: 8px !important;
  overflow: hidden !important;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.12) !important;
}

.ai-model-dialog .el-dialog__header {
  position: relative !important;
  margin-right: 0 !important;
  padding: 18px 56px 18px 24px !important;
  border-bottom: 1px solid #ebeef5 !important;
  background: #ffffff !important;
}

.ai-model-dialog .el-dialog__title {
  color: #303133 !important;
  font-size: 18px !important;
  font-weight: 600 !important;
}

.ai-model-dialog .el-dialog__headerbtn {
  position: absolute !important;
  top: 50% !important;
  right: 20px !important;
  transform: translateY(-50%) !important;
}

.ai-model-dialog .el-dialog__body {
  max-height: 64vh !important;
  overflow-y: auto !important;
  padding: 0 !important;
  background: #f5f7fa !important;
}

.ai-model-form {
  padding: 20px;
}

.form-section {
  margin-bottom: 16px;
  padding: 20px;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  background: #ffffff;

  &:last-child {
    margin-bottom: 0;
  }
}

.section-title {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 18px;
  color: #303133;
  font-size: 16px;
  font-weight: 600;

  .el-icon {
    color: #409eff;
    font-size: 20px;
  }
}

.form-tip {
  display: block;
  margin-top: 6px;
  line-height: 1.4;
}

.capability-row {
  .el-radio-group {
    min-height: 32px;
  }
}

.price-form-item {
  margin-bottom: 0;

  .el-form-item__content {
    min-width: 0;
  }
}

.price-editor {
  width: 100%;
  min-width: 132px;
}

.price-input {
  width: 100%;

  .el-input__wrapper {
    padding-left: 10px;
    padding-right: 34px;
    border-radius: 6px;
  }

  .el-input__inner {
    text-align: left;
    font-weight: 500;
  }
}

.price-unit {
  display: block;
  margin-top: 5px;
  color: #909399;
  font-size: 12px;
  line-height: 1;
  white-space: nowrap;
}

.model-dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 24px !important;
  border-top: 1px solid #ebeef5;
  background: #ffffff;
}

@media (max-width: 768px) {
  .ai-model-form {
    padding: 16px;
  }

  .form-section {
    padding: 16px;
  }
}
</style>

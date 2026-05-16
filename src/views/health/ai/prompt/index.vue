<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="58px"
      class="ai-prompt-query">
      <el-form-item :label="$t('aiPrompt.language')" prop="languageCode">
        <el-select v-model="queryParams.languageCode" :placeholder="$t('aiPrompt.selectLanguage')" clearable
          style="width: 150px">
          <el-option v-for="item in languageOptions" :key="item.value" :label="getLanguageOptionLabel(item)"
            :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item :label="$t('common.status')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="$t('aiPrompt.selectStatus')" clearable
          style="width: 150px">
          <el-option :label="$t('aiPrompt.enabled')" value="0" />
          <el-option :label="$t('aiPrompt.disabled')" value="1" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">{{ $t('common.search') }}</el-button>
        <el-button icon="Refresh" @click="resetQuery">{{ $t('common.reset') }}</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['ai:prompt:add']">{{
          $t('aiPrompt.addPrompt') }}</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate"
          v-hasPermi="['ai:prompt:edit']">{{ $t('common.edit') }}</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete"
          v-hasPermi="['ai:prompt:remove']">{{ $t('common.delete') }}</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['ai:prompt:export']">{{
          $t('common.export') }}</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="promptList" @selection-change="handleSelectionChange" border
      class="ai-prompt-table">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column :label="$t('aiPrompt.shortcut')" align="left" min-width="240" show-overflow-tooltip>
        <template #default="scope">
          <div class="prompt-main">
            <div class="prompt-title">{{ scope.row.promptTitle || "-" }}</div>
          </div>
        </template>
      </el-table-column>
      <el-table-column :label="$t('aiPrompt.content')" align="left" min-width="420" show-overflow-tooltip>
        <template #default="scope">
          <div class="prompt-content-preview">{{ getPlainContent(scope.row.promptContent) || "-" }}</div>
        </template>
      </el-table-column>
      <el-table-column :label="$t('aiPrompt.language')" align="center" prop="languageCode" width="130">
        <template #default="scope">
          <el-tag size="small" effect="light">{{ getLanguageLabel(scope.row.languageCode) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="$t('common.status')" align="center" prop="status" width="90">
        <template #default="scope">
          <el-tag :type="scope.row.status === '1' ? 'danger' : 'success'" size="small">
            {{ scope.row.status === "1" ? $t('aiPrompt.disabled') : $t('aiPrompt.enabled') }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="$t('views.operation')" align="center" width="140" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['ai:prompt:edit']">{{
            $t('common.edit') }}</el-button>
          <el-button link type="danger" icon="Delete" @click="handleDelete(scope.row)"
            v-hasPermi="['ai:prompt:remove']">{{ $t('common.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize"
      @pagination="getList" />

    <el-dialog :title="title" v-model="open" width="780px" top="8vh" append-to-body class="ai-prompt-dialog"
      :close-on-click-modal="false" destroy-on-close>
      <el-form ref="promptRef" :model="form" :rules="rules" label-width="132px" class="ai-prompt-form">
        <div class="form-section">
          <div class="section-title">
            <el-icon>
              <InfoFilled />
            </el-icon>
            <span>{{ $t('aiPrompt.basicInfo') }}</span>
          </div>
          <el-form-item :label="$t('aiPrompt.language')" prop="languageCode" class="language-tabs-form-item">
            <el-tabs v-if="!form.id" v-model="form.languageCode" class="language-tabs">
              <el-tab-pane v-for="item in languageOptions" :key="item.value" :label="item.label" :name="item.value" />
            </el-tabs>
            <el-tag v-else size="large" effect="light">{{ getLanguageLabel(form.languageCode) }}</el-tag>
            <el-text class="form-tip" type="info" size="small">
              {{ form.id ? $t('aiPrompt.languageReadonlyTip') : $t('aiPrompt.languageTip') }}
            </el-text>
          </el-form-item>
          <el-row :gutter="24">
            <el-col :span="24">
              <el-form-item :label="$t('aiPrompt.title')" prop="promptTitle">
                <el-input v-model.trim="form.promptTitle" :placeholder="$t('aiPrompt.titlePlaceholder')">
                  <template #prefix><el-icon>
                      <Postcard />
                    </el-icon></template>
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :xs="24" :sm="12">
              <el-form-item :label="$t('aiPrompt.status')">
                <el-radio-group v-model="form.status">
                  <el-radio label="0">{{ $t('aiPrompt.enabled') }}</el-radio>
                  <el-radio label="1">{{ $t('aiPrompt.disabled') }}</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :xs="24" :sm="12">
              <el-form-item :label="$t('aiPrompt.sort')" prop="sortOrder">
                <el-input-number v-model="form.sortOrder" :min="0" controls-position="right" style="width: 100%" />
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <div class="form-section">
          <div class="section-title">
            <el-icon>
              <ChatLineRound />
            </el-icon>
            <span>{{ $t('aiPrompt.promptContent') }}</span>
          </div>
          <el-form-item :label="$t('aiPrompt.content')" prop="promptContent" class="content-form-item">
            <el-input
              v-model="form.promptContent"
              type="textarea"
              :rows="8"
              maxlength="100"
              show-word-limit
              :placeholder="$t('aiPrompt.contentPlaceholder')"
              resize="vertical"
            />
            <el-text class="form-tip" type="info" size="small">{{ $t('aiPrompt.contentTip') }}</el-text>
          </el-form-item>
        </div>

        <div class="form-section">
          <div class="section-title">
            <el-icon>
              <Document />
            </el-icon>
            <span>{{ $t('aiPrompt.remarkSection') }}</span>
          </div>
          <el-form-item :label="$t('aiPrompt.remark')" prop="remark">
            <el-input v-model="form.remark" type="textarea" :rows="3" :placeholder="$t('aiPrompt.remarkPlaceholder')" />
          </el-form-item>
        </div>
      </el-form>
      <template #footer>
        <div class="dialog-footer prompt-dialog-footer">
          <el-button @click="cancel" size="large">
            <el-icon>
              <Close />
            </el-icon> {{ $t('common.cancel') }}
          </el-button>
          <el-button type="primary" @click="submitForm" size="large">
            <el-icon>
              <Check />
            </el-icon> {{ $t('aiPrompt.savePrompt') }}
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Prompt">
import { listPrompt, getPrompt, delPrompt, addPrompt, updatePrompt } from "@/api/health/ai/prompt";
import i18n, { getCurrentLang, languageOptions } from "@/language";
import { ChatLineRound, Check, Close, Document, InfoFilled, Postcard } from "@element-plus/icons-vue";

const { proxy } = getCurrentInstance();

const promptList = ref([]);
const open = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const title = ref("");

const data = reactive({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    promptTitle: null,
    languageCode: null,
    status: null,
  }
});

const { queryParams, form } = toRefs(data);
const rules = computed(() => ({
  languageCode: [{ required: true, message: i18n.global.t("aiPrompt.languageRequired"), trigger: "change" }],
  promptTitle: [{ required: true, message: i18n.global.t("aiPrompt.titleRequired"), trigger: "blur" }],
  promptContent: [
    { required: true, message: i18n.global.t("aiPrompt.contentRequired"), trigger: "blur" },
    { max: 100, message: i18n.global.t("aiPrompt.contentMaxLength"), trigger: "blur" }
  ],
}));

function getList() {
  loading.value = true;
  listPrompt(queryParams.value).then(response => {
    promptList.value = response.rows;
    total.value = response.total;
    loading.value = false;
  });
}

function getPlainContent(value) {
  if (!value) {
    return "";
  }
  return String(value)
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function getLanguageLabel(languageCode) {
  return languageOptions.find(item => item.value === languageCode)?.label || languageCode || "-";
}

function getLanguageOptionLabel(item) {
  return item ? `${item.label} ${item.value}` : "";
}

function getDefaultLanguageCode() {
  return queryParams.value.languageCode || getCurrentLang();
}

function cancel() {
  open.value = false;
  reset();
}

function reset() {
  form.value = {
    id: null,
    promptTitle: null,
    promptContent: null,
    languageCode: getDefaultLanguageCode(),
    sortOrder: 0,
    status: "0",
    remark: null,
    createTime: null,
    updateTime: null
  };
  proxy.resetForm("promptRef");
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
  title.value = i18n.global.t("aiPrompt.addTitle");
}

function handleUpdate(row) {
  reset();
  const _id = row.id || ids.value;
  getPrompt(_id).then(response => {
    form.value = {
      ...response.data,
      languageCode: response.data?.languageCode || getDefaultLanguageCode(),
      status: response.data?.status ?? "0",
      sortOrder: response.data?.sortOrder ?? 0
    };
    open.value = true;
    title.value = i18n.global.t("aiPrompt.editTitle");
  });
}

function submitForm() {
  proxy.$refs["promptRef"].validate(valid => {
    if (valid) {
      if (form.value.id != null) {
        updatePrompt(form.value).then(() => {
          proxy.$modal.msgSuccess(i18n.global.t("views.editSuccess"));
          open.value = false;
          getList();
        });
      } else {
        addPrompt(form.value).then(() => {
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
  proxy.$modal.confirm(i18n.global.t("aiPrompt.deleteConfirm", { id: _ids })).then(() => {
    return delPrompt(_ids);
  }).then(() => {
    getList();
    proxy.$modal.msgSuccess(i18n.global.t("views.deleteSuccess"));
  }).catch(() => {});
}

function handleExport() {
  proxy.download("health/prompt/export", {
    ...queryParams.value
  }, `prompt_${new Date().getTime()}.xlsx`);
}

getList();
</script>

<style lang="scss">
.ai-prompt-query :deep(.el-form-item__label),
.ai-prompt-form :deep(.el-form-item__label) {
  white-space: nowrap;
}

.ai-prompt-table {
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

.prompt-main {
  min-width: 0;
  padding: 4px 0;
}

.prompt-title {
  overflow: hidden;
  color: #303133;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.35;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.prompt-id {
  display: inline-flex;
  margin-top: 6px;
  padding: 1px 7px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  background: #fafbfc;
  color: #909399;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
  font-size: 12px;
  line-height: 19px;
}

.prompt-content-preview {
  display: -webkit-box;
  overflow: hidden;
  color: #606266;
  line-height: 1.55;
  text-overflow: ellipsis;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.ai-prompt-dialog .el-dialog {
  width: min(780px, 92vw) !important;
  border-radius: 8px !important;
  overflow: hidden !important;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.12) !important;
}

.ai-prompt-dialog .el-dialog__header {
  position: relative !important;
  margin-right: 0 !important;
  padding: 18px 56px 18px 24px !important;
  border-bottom: 1px solid #ebeef5 !important;
  background: #ffffff !important;
}

.ai-prompt-dialog .el-dialog__title {
  color: #303133 !important;
  font-size: 18px !important;
  font-weight: 600 !important;
}

.ai-prompt-dialog .el-dialog__headerbtn {
  position: absolute !important;
  top: 50% !important;
  right: 20px !important;
  transform: translateY(-50%) !important;
}

.ai-prompt-dialog .el-dialog__body {
  max-height: 64vh !important;
  overflow-y: auto !important;
  padding: 0 !important;
  background: #f5f7fa !important;
}

.ai-prompt-form {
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

.content-form-item {
  margin-bottom: 0;
}

.language-tabs-form-item {
  margin-bottom: 18px;

  .el-form-item__content {
    display: block;
  }
}

.language-tabs {
  width: 100%;

  .el-tabs__header {
    margin-bottom: 0;
  }

  .el-tabs__item {
    font-weight: 500;
  }
}

.form-tip {
  display: block;
  margin-top: 8px;
  line-height: 1.4;
}

.prompt-dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 24px !important;
  border-top: 1px solid #ebeef5;
  background: #ffffff;
}

@media (max-width: 768px) {
  .ai-prompt-form {
    padding: 16px;
  }

  .form-section {
    padding: 16px;
  }
}
</style>

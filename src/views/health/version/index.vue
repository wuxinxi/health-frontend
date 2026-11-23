<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="版本" prop="versionName">
        <el-input v-model="queryParams.versionName" placeholder="请输入版本" clearable @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="发布状态" prop="isPublish">
        <el-input v-model="queryParams.isPublish" placeholder="请输入是否发布 0否 1是" clearable @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="Plus" @click="handleAdd"
          v-hasPermi="['health:version:add']">新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate"
          v-hasPermi="['health:version:edit']">修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete"
          v-hasPermi="['health:version:remove']">删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="warning" plain icon="Download" @click="handleExport"
          v-hasPermi="['health:version:export']">导出</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="versionList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="ID" align="center" type="index" width="80" />
      <el-table-column label="版本" align="center" prop="versionCode" width="250">
        <template #default="scope">
          {{ scope.row.versionName }}-{{ scope.row.versionCode }}
        </template>
      </el-table-column>
      <el-table-column label="强制更新" align="center" prop="isForce" width="120">
        <template #default="scope">
          <el-tag v-if="scope.row.isForce === 1" type="warning">是</el-tag>
          <el-tag v-else type="info">否</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="apk大小" align="center" prop="fileSize" width="100">
        <template #default="scope">
          {{ Math.round(scope.row.fileSize/1024/1024*100)/100 }} M
        </template>
      </el-table-column>
      <el-table-column label="发布状态" align="center" prop="isPublish" width="120">
        <template #default="scope">
          <el-tag v-if="scope.row.isPublish === 1" type="success">已发布</el-tag>
          <el-tag v-else type="warning">未发布</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="可更新分组" align="center" min-width="126">
        <template #default="{ row }">
          {{ row.updateScope === 'SELECTED' ? `指定 ${row.updateDeptIds?.length ?? 0} 个机构` : '全部机构' }}
        </template>
      </el-table-column>
      <el-table-column label="apk名称" align="center" prop="apkFileName" width="300" />
      <el-table-column label="更新说明" prop="updateLog" > 
        <template #default="scope">
          <div class="update-log-cell">
              {{ scope.row.updateLog }}
           </div>
        </template>
      </el-table-column>
      <el-table-column :label="$t('device.updateTime')" align="center" prop="updateTime" width="160">
              <template #default="scope">
                <span>{{ parseTime(scope.row.updateTime, '{y}-{m}-{d} {h}:{i}:{s}') }}</span>
              </template>
            </el-table-column>
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width" width="150">
        <template #default="scope">
          <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)"
            v-hasPermi="['health:version:edit']">修改</el-button>
          <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)"
            v-hasPermi="['health:version:remove']">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total>0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize"
      @pagination="getList" />

    <el-dialog :title="title" v-model="open" :width="versionDialogWidth" append-to-body>
      <el-form ref="versionRef" :model="form" :rules="rules" label-width="var(--version-form-label-width)" class="version-dialog-form">
        <div class="version-identifiers">
          <el-form-item label="版本名称" prop="versionName">
            <el-input v-model="form.versionName" disabled />
          </el-form-item>
          <el-form-item label="版本号" prop="versionCode">
            <el-input v-model="form.versionCode" disabled />
          </el-form-item>
        </div>
        <el-form-item label="APK 文件" prop="apkFileName">
          <div class="apk-file" :title="form.apkFileName">
            <el-icon><Document /></el-icon>
            <span class="apk-file-name">{{ form.apkFileName }}</span>
          </div>
        </el-form-item>
        <el-form-item label="版本说明" prop="updateLog">
          <el-input v-model="form.updateLog" type="textarea" placeholder="请输入版本说明" :rows="3" />
        </el-form-item>
        <div class="version-publish-options">
          <el-form-item prop="isForce" label-width="0">
            <el-checkbox v-model="isForceBool">强制更新</el-checkbox>
          </el-form-item>
          <el-form-item prop="isPublish" label-width="0">
            <el-checkbox v-model="isPublishBool">发布</el-checkbox>
          </el-form-item>
        </div>

        <UpdateDeptScope v-if="open" v-model:scope="form.updateScope"
          v-model:department-ids="form.updateDeptIds" />
      </el-form>
      <template #footer>
        <el-button @click="cancel">取消</el-button>
        <el-button type="primary" @click="submitForm">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog title="上传新版本" v-model="uploadDialogVisible" :width="versionDialogWidth" append-to-body>
      <el-form ref="uploadFormRef" :rules="createRules" :model="uploadForm" label-width="var(--version-form-label-width)" class="version-dialog-form">
        <el-form-item label="APK 文件">
          <div class="version-upload-row">
            <div v-if="selectedApk" class="apk-file" :title="selectedApk.name">
              <el-icon><Document /></el-icon>
              <span class="apk-file-name">{{ selectedApk.name }}</span>
              <el-button link :icon="Close" aria-label="移除 APK" @click="handleFileRemove" />
            </div>
            <el-upload ref="apkUpload" class="version-upload" :class="{ 'version-upload-empty': !selectedApk }"
              :drag="!selectedApk" action="" accept=".apk" :auto-upload="false" :limit="1"
              :on-exceed="handleExceed" :file-list="uploadForm.fileList" :on-change="handleFileChange"
              :show-file-list="false">
              <el-button v-if="selectedApk" link type="primary">更换</el-button>
              <span v-else class="upload-placeholder">
                <el-icon><Upload /></el-icon>
                拖放 APK 文件，或<span>点击选择</span>
              </span>
            </el-upload>
          </div>
        </el-form-item>
        <el-form-item label="版本说明" prop="updateLog">
          <el-input v-model="uploadForm.updateLog" type="textarea" placeholder="请输入版本说明" :rows="3" />
        </el-form-item>
        <div class="version-publish-options">
          <el-form-item prop="isForce" label-width="0">
            <el-checkbox v-model="uploadForm.isForce">强制更新</el-checkbox>
          </el-form-item>
          <el-form-item prop="isPublish" label-width="0">
            <el-checkbox v-model="uploadForm.isPublish">立即发布</el-checkbox>
          </el-form-item>
        </div>

        <UpdateDeptScope v-if="uploadDialogVisible" v-model:scope="uploadForm.updateScope"
          v-model:department-ids="uploadForm.updateDeptIds" />
      </el-form>
      <template #footer>
        <el-button @click="uploadDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleUploadSave">上传并保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Version">
import { uploadNewVersion, listVersion, getVersion, delVersion, addVersion, updateVersion } from "@/api/health/version_manager";
import { ElMessage } from 'element-plus'
import { Close, Document, Upload } from '@element-plus/icons-vue'
import UpdateDeptScope from './UpdateDeptScope.vue'
const { proxy } = getCurrentInstance();
const versionDialogWidth = 'min(640px, calc(100vw - 32px))';

const versionList = ref([]);
const open = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const title = ref("");
const uploadDialogVisible = ref(false);
const uploadFormRef = ref(null);
const apkUpload = ref(null);

const data = reactive({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    versionCode: null,
    versionName: null,
    apkFileName: null,
    updateLog: null,
    isForce: null,
    fileSize: null,
    isPublish: null,
    md5: null,
    deptId: null,
    userId: null,
  },
  rules: {
    versionCode: [
      { required: true, message: "版本号不能为空", trigger: "blur" }
    ],
    versionName: [
      { required: true, message: "版本名称不能为空", trigger: "blur" }
    ],
    apkFileName: [
      { required: true, message: "apk名称不能为空", trigger: "blur" }
    ],
    isForce: [
      { required: true, message: "是否强制更新 0否 1是不能为空", trigger: "blur" }
    ],
    fileSize: [
      { required: true, message: "apk大小不能为空", trigger: "blur" }
    ],
    isPublish: [
      { required: true, message: "是否发布 0否 1是不能为空", trigger: "blur" }
    ],
  }
});

const uploadForm = reactive({
  updateLog: '',
  fileList: [],
  isForce: false,
  isPublish: false,
  updateScope: 'ALL',
  updateDeptIds: [],
});

const { queryParams, form, rules } = toRefs(data);
const selectedApk = computed(() => uploadForm.fileList[0]);

/** 查询版本管理列表 */
function getList() {
  loading.value = true;
  listVersion(queryParams.value).then(response => {
    versionList.value = response.rows;
    total.value = response.total;
    loading.value = false;
  });
}

const handleExceed = ([file]) => {
  apkUpload.value.clearFiles();
  apkUpload.value.handleStart(file);
};

const handleFileChange = (uploadFile, uploadFiles) => {
  // 更新文件列表（仅保留最新选择的文件，因为limit=1）
  uploadForm.fileList = uploadFiles.slice(-1);
};

const handleFileRemove = () => {
  uploadForm.fileList = [];
};


const createRules = {
  updateLog: [
    { required: true, message: '请输入版本描述', trigger: 'blur' }
  ],
};

function isUpdateScopeValid(values) {
  if (values.updateScope !== 'SELECTED' || values.updateDeptIds.length > 0) return true;
  ElMessage.warning('指定机构时，请至少选择一个机构');
  return false;
}

async function handleUploadSave() {
  const isValid = await uploadFormRef.value.validate().catch(err => { return false; });
  if (!isValid || !isUpdateScopeValid(uploadForm)) return;
  if(uploadForm.fileList.length === 0) {
    ElMessage.warning('请选择APK文件');
    return;
  }
  const apkFile = uploadForm.fileList[0].raw;
  proxy.$modal.loading("正在上传请稍候...");
  try {
    await uploadNewVersion(apkFile, {
      isForce: uploadForm.isForce ? 1 : 0,
      isPublish: uploadForm.isPublish ? 1 : 0,
      updateLog: uploadForm.updateLog,
      updateScope: uploadForm.updateScope,
      updateDeptIds: uploadForm.updateScope === 'SELECTED' ? uploadForm.updateDeptIds : [],
    });
    getList();
    ElMessage.success('上传成功');
    uploadDialogVisible.value = false;
  } catch {
    // 接口错误由请求层展示。
  } finally {
    proxy.$modal.closeLoading();
  }
}

// 计算属性：将 int 转换为 boolean（供 checkbox 使用）
const isForceBool = computed({
  get() {
    return form.value.isForce === 1; 
  },
  set(val) {
    form.value.isForce = val ? 1 : 0; 
  }
});

const isPublishBool = computed({
  get() {
    return form.value.isPublish === 1; 
  },
  set(val) {
    form.value.isPublish = val ? 1 : 0; 
  }
});

// 取消按钮
function cancel() {
  open.value = false;
  reset();
}

// 表单重置
function reset() {
  uploadForm.updateLog = '';
  uploadForm.fileList = [];
  uploadForm.isForce = false;
  uploadForm.isPublish = false;
  uploadForm.updateScope = 'ALL';
  uploadForm.updateDeptIds = [];
  uploadFormRef.value?.clearValidate();
}

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

/** 重置按钮操作 */
function resetQuery() {
  proxy.resetForm("queryRef");
  handleQuery();
}

// 多选框选中数据
function handleSelectionChange(selection) {
  ids.value = selection.map(item => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
}

/** 新增按钮操作 */
function handleAdd() {
  reset();
  uploadDialogVisible.value = true;
}

/** 修改按钮操作 */
function handleUpdate(row) {
  reset();
  const _id = row.id || ids.value
  getVersion(_id).then(response => {
    form.value = {
      ...response.data,
      updateScope: response.data.updateScope ?? 'ALL',
      updateDeptIds: (response.data.updateDeptIds ?? []).map(String),
    };
    open.value = true;
    title.value = "修改版本管理";
  });
}

/** 提交按钮 */
function submitForm() {
  proxy.$refs["versionRef"].validate(valid => {
    if (valid && isUpdateScopeValid(form.value)) {
      const payload = {
        ...form.value,
        updateDeptIds: form.value.updateScope === 'SELECTED' ? form.value.updateDeptIds : [],
      };
      if (payload.id != null) {
        updateVersion(payload).then(response => {
          proxy.$modal.msgSuccess("修改成功");
          open.value = false;
          getList();
        });
      } else {
        addVersion(payload).then(response => {
          proxy.$modal.msgSuccess("新增成功");
          open.value = false;
          getList();
        });
      }
    }
  });
}

/** 删除按钮操作 */
function handleDelete(row) {
  const _ids = row.id || ids.value;
  proxy.$modal.confirm('是否确认删除版本管理编号为"' + _ids + '"的数据项？').then(function() {
    return delVersion(_ids);
  }).then(() => {
    getList();
    proxy.$modal.msgSuccess("删除成功");
  }).catch(() => {});
}

/** 导出按钮操作 */
function handleExport() {
  proxy.download('health/version/export', {
    ...queryParams.value
  }, `version_${new Date().getTime()}.xlsx`)
}

getList();
</script>

<style scoped>
.version-dialog-form {
  --version-form-label-width: 92px;
  max-height: min(72vh, 680px);
  overflow-y: auto;
}

.version-identifiers {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: 16px;
}

.version-upload-row {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-width: 0;
}

.apk-file {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  max-width: 100%;
  padding: 5px 10px;
  border: 1px solid var(--el-border-color-light);
  border-radius: 6px;
  background: var(--el-fill-color-light);
  line-height: 22px;
}

.apk-file .el-icon,
.apk-file .el-button,
.version-upload {
  flex-shrink: 0;
}

.apk-file-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.version-upload-empty {
  width: 100%;
}

.version-upload-empty :deep(.el-upload-dragger) {
  padding: 12px 16px;
  background: var(--el-fill-color-extra-light);
}

.upload-placeholder {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 4px;
  color: var(--el-text-color-regular);
  line-height: 22px;
}

.upload-placeholder span {
  color: var(--el-color-primary);
}

.version-publish-options {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  padding-inline-start: var(--version-form-label-width);
}

.version-publish-options .el-form-item {
  margin-bottom: 12px;
}

@media (max-width: 600px) {
  .version-identifiers {
    grid-template-columns: 1fr;
  }
}

.update-log-cell {
  /* 核心：允许换行 + 超出高度时显示垂直滚动条 */
  white-space: pre-wrap; /* 识别 \n 换行 */
  max-height: 80px; /* 最大高度（根据需求调整） */
  overflow-y: auto; /* 垂直方向超出时显示滚动条 */
  overflow-x: hidden; /* 禁止水平滚动条 */

  /* 其他样式优化 */
  line-height: 1.5; 
  padding: 6px 8px;
  font-size: 14px; /* 字体大小 */
  border-radius: 4px; /* 圆角（可选） */
  background-color: #f9f9f9cf; /* 背景色（可选） */
}

/* 美化滚动条（可选，适配 Chrome 浏览器） */
.update-log-cell::-webkit-scrollbar {
  width: 6px; /* 滚动条宽度 */
}
.update-log-cell::-webkit-scrollbar-thumb {
  background-color: #ddd; /* 滚动条颜色 */
  border-radius: 3px; /* 滚动条圆角 */
}
.update-log-cell::-webkit-scrollbar-track {
  background-color: transparent; /* 滚动条轨道透明 */
}
</style>
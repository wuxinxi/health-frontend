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

    <!-- 添加或修改版本管理对话框 -->
    <el-dialog :title="title" v-model="open" width="500px" append-to-body>
      <el-form ref="versionRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="版本号" prop="versionCode">
          <el-input v-model="form.versionCode" placeholder="请输入版本号"  disabled/>
        </el-form-item>
        <el-form-item label="版本名称" prop="versionName">
          <el-input v-model="form.versionName" placeholder="请输入版本名称"  disabled/>
        </el-form-item>
        <el-form-item label="apk名称" prop="apkFileName">
          <el-input v-model="form.apkFileName" placeholder="请输入apk名称"  disabled/>
        </el-form-item>
        <el-form-item label="更新说明" prop="updateLog">
          <el-input v-model="form.updateLog" type="textarea" placeholder="请输入内容" height="300px" />
        </el-form-item>
        <el-form-item label="强制更新" prop="isForce">
          <el-checkbox v-model="isForceBool">强制更新</el-checkbox>
        </el-form-item>
        <el-form-item label="发布状态" prop="isPublish">
          <el-checkbox v-model="isPublishBool">发布</el-checkbox>
        </el-form-item>
      
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 上传新版本对话框 -->
    <el-dialog title="上传新版本" v-model="uploadDialogVisible">
      <el-form ref="uploadFormRef" :rules="createRules" :model="uploadForm" label-width="100px">
        <el-form-item label="选择文件">
          <el-upload class="upload-demo" drag action="" accept=".apk" :auto-upload="false" :limit="1"
            :on-exceed="handleExceed" :file-list="uploadForm.fileList" :on-change="handleFileChange"
            :on-remove="handleFileRemove" :multiple="false">
            <el-icon class="el-icon--upload"><upload-filled /></el-icon>
            <div class="el-upload__text">
              拖放APK文件到此处或 <em>点击上传</em>
            </div>
            <template #tip>
              <div class="el-upload__tip">
                仅支持上传APK文件，大小不超过100MB
              </div>
            </template>
          </el-upload>
        </el-form-item>
        <el-form-item label="版本描述" prop="updateLog">
          <el-input v-model="uploadForm.updateLog" type="textarea" placeholder="请输入版本描述" rows="5" />
        </el-form-item>
        <el-form-item prop="isForce">
          <el-checkbox v-model="uploadForm.isForce">强制更新</el-checkbox>
        </el-form-item>
        <el-form-item prop="isPublish">
          <el-checkbox v-model="uploadForm.isPublish">立即发布</el-checkbox>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="uploadDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleUploadSave">上传并保存</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Version">
import { uploadNewVersion, listVersion, getVersion, delVersion, addVersion, updateVersion } from "@/api/health/version_manager";
import { ElMessage } from 'element-plus'
const { proxy } = getCurrentInstance();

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
});

const { queryParams, form, rules } = toRefs(data);

/** 查询版本管理列表 */
function getList() {
  loading.value = true;
  listVersion(queryParams.value).then(response => {
    versionList.value = response.rows;
    total.value = response.total;
    loading.value = false;
  });
}

const handleExceed = () => {
  ElMessage.warning('最多只能上传一个APK文件');
};

const handleFileChange = (uploadFile, uploadFiles) => {
  // 更新文件列表（仅保留最新选择的文件，因为limit=1）
  uploadForm.fileList = uploadFiles.slice(-1);
};

// 处理文件删除（更新fileList）
const handleFileRemove = () => {
  uploadForm.fileList = []; 
};


const createRules = {
  updateLog: [
    { required: true, message: '请输入版本描述', trigger: 'blur' }
  ],
};

async function handleUploadSave() {
  const isValid = await uploadFormRef.value.validate().catch(err => { return false; });
  if (!isValid) return;
  if(uploadForm.fileList.length === 0) {
    ElMessage.warning('请选择APK文件');
    return;
  }
  const apkFile = uploadForm.fileList[0].raw;
  proxy.$modal.loading("正在上传请稍候...");
  uploadNewVersion(apkFile, {
    isForce: uploadForm.isForce ? 1 : 0,
    isPublish: uploadForm.isPublish ? 1 : 0,
    updateLog: uploadForm.updateLog,
  }).then(res => { 
    getList();
    ElMessage.success('上传成功');
    uploadDialogVisible.value = false;
    proxy.$modal.closeLoading();
  }).catch(err => {
    proxy.$modal.closeLoading();
    ElMessage.error('上传失败');
  });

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
  proxy.resetForm("uploadFormRef");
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
    form.value = response.data;
    open.value = true;
    title.value = "修改版本管理";
  });
}

/** 提交按钮 */
function submitForm() {
  proxy.$refs["versionRef"].validate(valid => {
    if (valid) {
      if (form.value.id != null) {
        updateVersion(form.value).then(response => {
          proxy.$modal.msgSuccess("修改成功");
          open.value = false;
          getList();
        });
      } else {
        addVersion(form.value).then(response => {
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
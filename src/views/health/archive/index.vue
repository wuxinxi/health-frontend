<template>
  <div class="app-container">
    <split-pane-layout @dept-change="handleDeptChange" ref="splitPaneRef">
      <template #right="{ selectedDept }">
        <el-col>
          <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="68px">
            <el-form-item :label="$t('views.idCard')" prop="idCard">
              <el-input v-model="queryParams.idCard" :placeholder="$t('views.pleaseEnter') + $t('views.idCard')"
                clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('views.name')" prop="name">
              <el-input v-model="queryParams.name" :placeholder="$t('views.pleaseEnter') + $t('views.name')" clearable
                @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('views.phone')" prop="selfPhone">
              <el-input v-model="queryParams.selfPhone" :placeholder="$t('views.pleaseEnterPhone')" clearable
                @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleQuery">{{ $t('views.search') }}</el-button>
              <el-button icon="Refresh" @click="resetQuery">{{ $t('views.reset') }}</el-button>
            </el-form-item>
          </el-form>

          <el-row :gutter="10" class="mb8">
            <el-col :span="1.5">
              <el-button type="primary" plain icon="Plus" @click="handleAddArchive"
                v-hasPermi="['health:archive:add']">{{
                $t('views.add') }}</el-button>
            </el-col>
            <el-col :span="1.5">
              <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate"
                v-hasPermi="['health:archive:edit']">{{ $t('views.edit') }}</el-button>
            </el-col>
            <el-col :span="1.5">
              <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete"
                v-hasPermi="['health:archive:remove']">{{ $t('views.delete') }}</el-button>
            </el-col>
            <el-col :span="1.5">
              <el-button type="info" plain icon="Upload" @click="handleImport"
                v-hasPermi="['system:user:import']">{{ $t('views.import') }}</el-button>
            </el-col>
            <el-col :span="1.5">
              <el-button type="warning" plain icon="Download" @click="handleExport"
                v-hasPermi="['health:archive:export']">{{ $t('views.export') }}</el-button>
            </el-col>
            <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
          </el-row>

          <el-table v-loading="loading" :data="archiveList" border @selection-change="handleSelectionChange"
            @row-click="navigateToProfile">
            <el-table-column type="selection" width="55" align="center" />
            <el-table-column :label="$t('views.serialNumber')" align="center" type="index" width="60" v-if="false" />
            <el-table-column label="ID" align="center" prop="id" v-if="false" />
            <el-table-column :label="$t('views.name')" align="center" prop="name" width="110">
              <template #default="scope">
                <span class="name-link" @click.stop="navigateToReport(scope.row)">
                  {{ scope.row.name }}
                </span>
              </template>
            </el-table-column>
            <el-table-column :label="$t('views.gender')" align="center" prop="gender" width="80">
              <template #default="scope">
                <dict-tag :options="sys_user_sex" :value="scope.row.gender" />
              </template>
            </el-table-column>
            <el-table-column :label="$t('views.birthday')" align="center" prop="birthday" width="110" />
            <el-table-column :label="$t('views.idCard')" align="center" prop="idCard" width="180" />
            <el-table-column :label="$t('views.phone')" align="center" prop="selfPhone" width="120" />
            <el-table-column :label="$t('views.address')" align="center" prop="address" min-width="210">
              <template #default="scope">
                <span class="single-cell">
                  {{ scope.row.address }}
                </span>
              </template>
            </el-table-column>
            <el-table-column :label="$t('device.dept')" align="center" prop="deptId" min-width="150">
              <template #default="scope">
                <span class="single-cell">{{ getDeptNameById(scope.row.deptId) }}</span>
              </template>
            </el-table-column>
            <el-table-column :label="$t('device.createTime')" align="center" prop="createTime" width="160" />
            <el-table-column :label="$t('views.operation')" align="center" class-name="small-padding fixed-width"
              width="150">
              <template #default="scope">
                <el-button link type="primary" icon="Edit" @click.native.stop="navigateToProfile(scope.row)"
                  v-hasPermi="['health:archive:edit']">{{ $t('views.edit') }}</el-button>
                <el-button link type="primary" icon="Delete" @click.native.stop="handleDelete(scope.row)"
                  v-hasPermi="['health:archive:remove']">{{ $t('views.delete') }}</el-button>
              </template>
            </el-table-column>
          </el-table>

          <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
            :page-sizes="[10, 15, 20, 30, 50]"
            v-model:limit="queryParams.pageSize" @pagination="getList" />

        </el-col>
      </template>
    </split-pane-layout>

    <!-- 导入对话框 -->
    <el-dialog :title="upload.title" v-model="upload.open" width="400px" append-to-body>
      <el-upload ref="uploadRef" :limit="1" accept=".xlsx, .xls" :headers="upload.headers" :action="upload.url + '?updateSupport=' + upload.updateSupport" :disabled="upload.isUploading" :on-progress="handleFileUploadProgress" :on-success="handleFileSuccess" :auto-upload="false" drag>
        <el-icon class="el-icon--upload"><upload-filled /></el-icon>
        <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
        <template #tip>
          <div class="el-upload__tip text-center">
            <div class="el-upload__tip">
              <el-checkbox v-model="upload.updateSupport" />是否更新已经存在的用户数据
            </div>
            <span>仅允许导入xls、xlsx格式文件。</span>
            <el-link type="primary" :underline="false" style="font-size: 12px; vertical-align: baseline" @click="importTemplate">下载模板</el-link>
          </div>
        </template>
      </el-upload>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitFileForm">确 定</el-button>
          <el-button @click="upload.open = false">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 添加或修改用户档案对话框 -->
    <el-dialog :title="title" v-model="open" width="500px" append-to-body>
      <el-form ref="archiveRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item :label="$t('views.address')" prop="address">
          <el-input v-model="form.address" :placeholder="$t('views.pleaseEnter') + $t('views.address')"
            :disabled="isUpdate" />
        </el-form-item>
        <el-form-item :label="$t('views.birthday')" prop="birthday">
          <el-date-picker clearable v-model="form.birthday" type="date" value-format="YYYY-MM-DD"
            :placeholder="$t('views.pleaseSelect')" :disabled="isUpdate">
          </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('views.gender')" prop="gender">
          <el-radio-group v-model="form.gender" :disabled="isUpdate">
            <el-radio v-for="dict in sys_user_sex" :key="dict.value" :label="parseInt(dict.value)">{{ dict.label
              }}</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item :label="$t('views.idCard')" prop="idCard">
          <el-input v-model="form.idCard" :placeholder="$t('views.pleaseEnterIdCard')" :disabled="isUpdate" />
        </el-form-item>
        <el-form-item :label="$t('views.name')" prop="name">
          <el-input v-model="form.name" :placeholder="$t('views.pleaseEnterName')" :disabled="isUpdate" />
        </el-form-item>
        <el-form-item :label="$t('views.phone')" prop="selfPhone">
          <el-input v-model="form.selfPhone" :placeholder="$t('views.pleaseEnterPhone')" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">{{ $t('views.confirm') }}</el-button>
          <el-button @click="cancel">{{ $t('views.cancel') }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Archive">
import { addArchive, delArchive, getArchive, listArchive, updateArchive } from "@/api/health/archive";
import SplitPaneLayout from "@/components/SplitPaneLayout";
import { REFRESH_ARCHIVE_LIST } from "@/constants/bus_constants";
import i18n from '@/language';
import { getToken } from "@/utils/auth";
import emitter from "@/utils/bus";

const { proxy } = getCurrentInstance();
const { sys_user_sex } = proxy.useDict('sys_user_sex');

const archiveList = ref([]);
const open = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const title = ref("");

//是否是创建
const isUpdate = ref(true);

const splitPaneRef = ref(null)

const upload = reactive({
  // 是否显示弹出层（用户导入）
  open: false,
  // 弹出层标题（用户导入）
  title: "",
  // 是否禁用上传
  isUploading: false,
  // 是否更新已经存在的用户数据
  updateSupport: 0,
  // 设置上传的请求头部
  headers: { Authorization: "Bearer " + getToken() },
  // 上传的地址
  url: import.meta.env.VITE_APP_BASE_API + "/health/archive/importData"
});

// 修改表单验证规则中的提示信息
const data = reactive({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 15,
    pageSizes:[15, 20, 30, 50],
    idCard: null,
    name: null,
    selfPhone: null,
  },
  rules: {
    address: [
      { required: true, message: i18n.global.t('views.required.address'), trigger: "blur" }
    ],
    birthday: [
      { required: true, message: i18n.global.t('views.required.birthday'), trigger: "blur" }
    ],
    gender: [
      { required: true, message: i18n.global.t('views.required.gender'), trigger: "change" }
    ],
    idCard: [
      { required: true, message: i18n.global.t('views.required.idCard'), trigger: "blur" }
    ],
    name: [
      { required: true, message: i18n.global.t('views.required.name'), trigger: "blur" }
    ],
    selfPhone: [
      { required: true, message: i18n.global.t('views.required.phone'), trigger: "blur" }
    ],
  }
});

const { queryParams, form, rules } = toRefs(data);

// 跳转到档案详情页面
function navigateToProfile(row) {
  if (window.getSelection().toString() !== "") {
    return
  }
  
  const id = row.id;
  proxy.$router.push({ path: `/archive/info/${id}` });
}

function navigateToReport(row) {
  const id = row.id
  proxy.$router.push({
    path: `/archive/report/${id}`,
  })
}

/** 查询用户档案列表 */
function getList() {
  loading.value = true;
  listArchive(queryParams.value).then(response => {
    archiveList.value = response.rows;
    total.value = response.total;
    loading.value = false;
  });
}

// 取消按钮
function cancel() {
  open.value = false;
  reset();
}

// 表单重置
function reset() {
  form.value = {
    id: null,
    address: null,
    birthday: null,
    gender: null,
    idCard: null,
    macdz: null,
    name: null,
    deptId: null,
    userId: null,
    selfPhone: null,
    createTime: null,
    updateTime: null
  };
  proxy.resetForm("archiveRef");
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
  isUpdate.value = false;
  open.value = true;
  title.value = i18n.global.t('views.addArchive');
}

function handleAddArchive() {
  const d_id = queryParams.value.deptId;
  proxy.$router.push({ path: `/archive/create`, query: d_id === undefined ? { } : { d_id } });
}

/** 修改按钮操作 */
function handleUpdate(row) {
  reset();
  isUpdate.value = true;
  const _id = row.id || ids.value
  getArchive(_id).then(response => {
    form.value = response.data;
    open.value = true;
    title.value = i18n.global.t('views.editArchive');
  });
}

/** 提交按钮 */
function submitForm() {
  proxy.$refs["archiveRef"].validate(valid => {
    if (valid) {
      if (form.value.id != null) {
        updateArchive(form.value).then(response => {
          proxy.$modal.msgSuccess(i18n.global.t('views.editSuccess'));
          open.value = false;
          getList();
        });
      } else {
        addArchive(form.value).then(response => {
          proxy.$modal.msgSuccess(i18n.global.t('views.addSuccess'));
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

  proxy.$modal.confirm(i18n.global.t('views.deleteConfirm', { id: _ids })).then(function () {
    return delArchive(_ids);
  }).then(() => {
    getList();
    proxy.$modal.msgSuccess(i18n.global.t('views.deleteSuccess'));
  }).catch(() => { });
}

/** 导出按钮操作 */
function handleExport() {
  proxy.download('health/archive/export', {
    ...queryParams.value
  }, `archive_${new Date().getTime()}.xlsx`)
}

/** 导入按钮操作 */
function handleImport() {
  upload.title = "用户导入";
  upload.open = true;
};

/** 下载模板操作 */
function importTemplate() {
  proxy.download("health/archive/importTemplate", {
  }, `archive_template_${new Date().getTime()}.xlsx`);
};

/**文件上传中处理 */
const handleFileUploadProgress = (event, file, fileList) => {
  upload.isUploading = true;
};

/** 文件上传成功处理 */
const handleFileSuccess = (response, file, fileList) => {
  upload.open = false;
  upload.isUploading = false;
  proxy.$refs["uploadRef"].handleRemove(file);
  proxy.$alert("<div style='overflow: auto;overflow-x: hidden;max-height: 70vh;padding: 10px 20px 0;'>" + response.msg + "</div>", "导入结果", { dangerouslyUseHTMLString: true });
  getList();
};

/** 提交上传文件 */
function submitFileForm() {
  proxy.$refs["uploadRef"].submit();
};

/** 部门变更处理 */
function handleDeptChange(dept) {
  queryParams.value.deptId = dept.id;
  handleQuery();
}

function getDeptNameById(deptId) {
  if (deptId == null) {
    return '';
  }
  return splitPaneRef.value?.getDeptNameById(deptId) || '';
}

onMounted(() => {
  emitter.on(REFRESH_ARCHIVE_LIST, () => {
    getList();
  })
});

onUnmounted(() => {
  emitter.off(REFRESH_ARCHIVE_LIST);
});

getList();
</script>

<style scoped>
.name-link {
  cursor: pointer;
  color: #409EFF;
  text-decoration: none;
}

.name-link:hover {
  text-decoration: underline;
}

.single-cell {
  display: inline-block;
  width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  vertical-align: middle;
}
</style>
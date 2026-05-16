<template>
  <div class="app-container">
    <split-pane-layout @dept-change="handleNodeClick" ref="splitPaneRef"> >
      <template #right="{ selectedDept }"> 
         <el-col>
            <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="68px">
              <el-form-item :label="$t('sys.userName2')" prop="userName">
                <el-input v-model="queryParams.userName" :placeholder="$t('sys.placeholderUserName')" clearable style="width: 240px" @keyup.enter="handleQuery" />
              </el-form-item>
              <el-form-item :label="$t('user.phone')" prop="phonenumber">
                <el-input v-model="queryParams.phonenumber" :placeholder="$t('sys.placeholderPhone')" clearable style="width: 240px" @keyup.enter="handleQuery" />
              </el-form-item>
              <el-form-item :label="$t('common.status')" prop="status">
                <el-select v-model="queryParams.status" :placeholder="$t('sys.userStatus')" clearable style="width: 240px">
                  <el-option v-for="dict in sys_normal_disable" :key="dict.value" :label="dict.label" :value="dict.value" />
                </el-select>
              </el-form-item>
              <el-form-item :label="$t('sys.createTime')" style="width: 308px">
                <el-date-picker v-model="dateRange" value-format="YYYY-MM-DD" type="daterange" range-separator="-" :start-placeholder="$t('sys.startDate')" :end-placeholder="$t('sys.endDate')"></el-date-picker>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" icon="Search" @click="handleQuery">{{ $t('common.search') }}</el-button>
                <el-button icon="Refresh" @click="resetQuery">{{ $t('common.reset') }}</el-button>
              </el-form-item>
            </el-form>

            <el-row :gutter="10" class="mb8">
              <el-col :span="1.5">
                <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['system:user:add']">{{ $t('common.add') }}</el-button>
              </el-col>
              <el-col :span="1.5">
                <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate" v-hasPermi="['system:user:edit']">{{ $t('views.edit') }}</el-button>
              </el-col>
              <el-col :span="1.5">
                <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete" v-hasPermi="['system:user:remove']">{{ $t('common.delete') }}</el-button>
              </el-col>
              <el-col :span="1.5">
                <el-button type="info" plain icon="Upload" @click="handleImport" v-hasPermi="['system:user:import']">{{ $t('views.import') }}</el-button>
              </el-col>
              <el-col :span="1.5">
                <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['system:user:export']">{{ $t('common.export') }}</el-button>
              </el-col>
              <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" :columns="columns"></right-toolbar>
            </el-row>

            <el-table v-loading="loading" :data="userList" @selection-change="handleSelectionChange">
              <el-table-column type="selection" width="50" align="center" />
              <el-table-column :label="$t('sys.userNum')" align="center" key="userId" prop="userId" v-if="columns[0].visible" />
              <el-table-column :label="$t('sys.loginAccount')" align="center" key="userName" prop="userName" v-if="columns[1].visible" :show-overflow-tooltip="true" />
              <el-table-column :label="$t('sys.nickName')" align="center" key="nickName" prop="nickName" v-if="columns[2].visible" :show-overflow-tooltip="true" />
              <el-table-column :label="$t('sys.dept')" align="center" key="deptName" prop="dept.deptName" v-if="columns[3].visible" :show-overflow-tooltip="true" />
              <el-table-column :label="$t('user.phone')" align="center" key="phonenumber" prop="phonenumber" v-if="columns[4].visible" width="120" />
              <el-table-column :label="$t('common.status')" align="center" key="status" v-if="columns[5].visible">
                <template #default="scope">
                  <el-switch
                    v-model="scope.row.status"
                    active-value="0"
                    inactive-value="1"
                    @change="handleStatusChange(scope.row)"
                  ></el-switch>
                </template>
              </el-table-column>
              <el-table-column :label="$t('device.createTime')" align="center" prop="createTime" v-if="columns[6].visible" width="160">
                <template #default="scope">
                  <span>{{ parseTime(scope.row.createTime) }}</span>
                </template>
              </el-table-column>
              <el-table-column :label="$t('views.operation')" align="center" width="150" class-name="small-padding fixed-width">
                <template #default="scope">
                  <el-tooltip :content="$t('views.edit')" placement="top" v-if="scope.row.userId !== 1">
                    <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['system:user:edit']"></el-button>
                  </el-tooltip>
                  <el-tooltip :content="$t('views.delete')" placement="top" v-if="scope.row.userId !== 1">
                    <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['system:user:remove']"></el-button>
                  </el-tooltip>
                  <el-tooltip :content="$t('sys.resetPassword')" placement="top" v-if="scope.row.userId !== 1">
                    <el-button link type="primary" icon="Key" @click="handleResetPwd(scope.row)" v-hasPermi="['system:user:resetPwd']"></el-button>
                  </el-tooltip>
                  <el-tooltip :content="$t('sys.assignRole')" placement="top" v-if="scope.row.userId !== 1">
                    <el-button link type="primary" icon="CircleCheck" @click="handleAuthRole(scope.row)" v-hasPermi="['system:user:edit']"></el-button>
                  </el-tooltip>
                </template>
              </el-table-column>
            </el-table>
            <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
          </el-col>
      </template>
    </split-pane-layout>

    <!-- 添加或修改用户配置对话框 -->
    <el-dialog :title="title" v-model="open" width="650px" append-to-body>
      <el-form :model="form" :rules="rules" ref="userRef" label-width="100px">
        <el-row>
          <el-col :span="12">
            <el-form-item :label="$t('sys.nickName')" prop="nickName">
              <el-input v-model="form.nickName" :placeholder="$t('sys.placeholderUserNick')" maxlength="30" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('sys.affDept')" prop="deptId">
              <el-tree-select v-model="form.deptId" :data="enabledDeptOptions" :props="{ value: 'id', label: 'label', children: 'children' }" value-key="id" :placeholder="$t('sys.placeholderAffDept')" check-strictly @change="handleDeptSelect">
                <template #prefix>
                  <el-icon style="cursor: pointer; color: var(--el-color-primary);" @click.stop="handleAddDept"><Plus /></el-icon>
                </template>
                <template #footer>
                  <el-button link type="primary" icon="Plus" style="width: 100%; justify-content: center; padding: 8px 0;" @click="handleAddDept">{{ $t('common.add') }}</el-button>
                </template>
              </el-tree-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item :label="$t('user.phone')" prop="phonenumber">
              <el-input v-model="form.phonenumber" :placeholder="$t('sys.placeholderPhone')" maxlength="11" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('sys.email')" prop="email">
              <el-input v-model="form.email" :placeholder="$t('sys.placeholderEmail')" maxlength="50" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item v-if="form.userId == undefined" :label="$t('sys.loginAccount2')" prop="userName">
              <el-input v-model="form.userName" :placeholder="$t('sys.placeholderLoginAccount')" maxlength="30" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item v-if="form.userId == undefined" :label="$t('sys.userPassword')" prop="password">
              <el-input v-model="form.password" :placeholder="$t('sys.placeholderUserPassword')" type="password" maxlength="20" show-password />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item :label="$t('sys.gender')">
              <el-select v-model="form.sex" :placeholder="$t('views.pleaseSelect')">
                <el-option v-for="dict in sys_user_sex" :key="dict.value" :label="dict.label" :value="dict.value"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('common.status')">
              <el-radio-group v-model="form.status">
                <el-radio v-for="dict in sys_normal_disable" :key="dict.value" :value="dict.value">{{ dict.label }}</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item :label="$t('sys.post')">
              <el-select v-model="form.postIds" multiple :placeholder="$t('views.pleaseSelect')">
                <el-option v-for="item in postOptions" :key="item.postId" :label="item.postName" :value="item.postId" :disabled="item.status == 1"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item v-bind:is="$t('sys.role')">
              <el-select v-model="form.roleIds" multiple :placeholder="$t('views.pleaseSelect')">
                <el-option v-for="item in roleOptions" :key="item.roleId" :label="item.roleName" :value="item.roleId" :disabled="item.status == 1"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item :label="$t('device.remark')">
              <el-input v-model="form.remark" type="textarea" :placeholder="$t('checkups.form.contentPlaceholder')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">{{ $t('checkups.form.confirm') }}</el-button>
          <el-button @click="cancel">{{ $t('checkups.form.cancel') }}</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 用户导入对话框 -->
    <el-dialog :title="upload.title" v-model="upload.open" width="400px" append-to-body>
      <el-upload ref="uploadRef" :limit="1" accept=".xlsx, .xls" :headers="upload.headers" :action="upload.url + '?updateSupport=' + upload.updateSupport" :disabled="upload.isUploading" :on-progress="handleFileUploadProgress" :on-success="handleFileSuccess" :auto-upload="false" drag>
        <el-icon class="el-icon--upload"><upload-filled /></el-icon>
        <div class="el-upload__text">{{  $t('sys.placeholderUploadAvatar') }}<em>{{ $t('sys.uploadAvatarTip') }}</em></div>
        <template #tip>
          <div class="el-upload__tip text-center">
            <div class="el-upload__tip">
              <el-checkbox v-model="upload.updateSupport" />{{  $t('sys.isUpdate') }}
            </div>
            <span>{{ $t('sys.importTip') }}</span>
            <el-link type="primary" :underline="false" style="font-size: 12px; vertical-align: baseline" @click="importTemplate">{{ $t('sys.downloadTemplate') }}</el-link>
          </div>
        </template>
      </el-upload>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitFileForm">{{ $t('checkups.form.confirm') }}</el-button>
          <el-button @click="upload.open = false">{{ $t('checkups.form.cancel') }}</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 新增部门对话框 -->
    <el-dialog :title="deptTitle" v-model="deptDialogOpen" width="680px" append-to-body>
      <el-form ref="deptFormRef" :model="deptForm" :rules="deptRules" label-width="100px">
        <el-row>
          <el-col :span="24">
            <el-form-item :label="$t('sys.parentDept')" prop="parentId">
              <el-tree-select
                v-model="deptForm.parentId"
                :data="deptDialogDeptOptions"
                :props="{ value: 'deptId', label: 'deptName', children: 'children' }"
                value-key="deptId"
                :placeholder="$t('sys.selectParentDept')"
                check-strictly
                @change="handleDeptParentChange"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('sys.deptName')" prop="deptName">
              <el-input v-model="deptForm.deptName" :placeholder="$t('sys.placeholderDeptName')" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('sys.sort')" prop="orderNum">
              <el-input-number v-model="deptForm.orderNum" controls-position="right" :min="0" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('sys.deptManager')" prop="leader">
              <el-input v-model="deptForm.leader" :placeholder="$t('sys.placeholderDeptManager')" maxlength="20" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('sys.contactPhone')" prop="phone">
              <el-input v-model="deptForm.phone" :placeholder="$t('sys.placeholderContactPhone')" maxlength="11" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('sys.email')" prop="email">
              <el-input v-model="deptForm.email" :placeholder="$t('sys.placeholderEmail')" maxlength="50" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('sys.deptStatus')">
              <el-radio-group v-model="deptForm.status">
                <el-radio v-for="dict in sys_normal_disable" :key="dict.value" :value="dict.value">{{ dict.label }}</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitDeptForm">{{ $t('checkups.form.confirm') }}</el-button>
          <el-button @click="deptDialogOpen = false">{{ $t('checkups.form.cancel') }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="User">
import { getToken } from "@/utils/auth";
import useAppStore from '@/store/modules/app'
import useUserStore from '@/store/modules/user'
import { changeUserStatus, listUser, resetUserPwd, delUser, getUser, updateUser, addUser, deptTreeSelect } from "@/api/system/user";
import { addDept, listDept, getMaxOrderNum } from "@/api/system/dept";
import { ElMessageBox } from "element-plus";
import { Splitpanes, Pane } from "splitpanes"
import "splitpanes/dist/splitpanes.css"
import i18n from "@/language";
import SplitPaneLayout from "@/components/SplitPaneLayout";

const router = useRouter();
const appStore = useAppStore()
const userStore = useUserStore()
const { proxy } = getCurrentInstance();
const { sys_normal_disable, sys_user_sex } = proxy.useDict("sys_normal_disable", "sys_user_sex");
const splitPaneRef = ref(null)

const userList = ref([]);
const open = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const title = ref("");
const dateRange = ref([]);
const deptName = ref("");
const deptOptions = ref(undefined);
const enabledDeptOptions = ref(undefined);
const initPassword = ref(undefined);
const postOptions = ref([]);
const roleOptions = ref([]);
/*** 新增部门相关 */
const deptDialogOpen = ref(false);
const deptTitle = ref("");
const deptDialogDeptOptions = ref([]);
const deptForm = ref({});
const deptRules = {
  parentId: [{ required: true, message: i18n.global.t('sys.parentDeptRequired'), trigger: "blur" }],
  deptName: [{ required: true, message: i18n.global.t('sys.deptNameRequired'), trigger: "blur" }],
  orderNum: [{ required: true, message: i18n.global.t('sys.orderNumRequired'), trigger: "blur" }],
  email: [{ type: "email", message: i18n.global.t('sys.emailFormatError'), trigger: ["blur", "change"] }],
  phone: [{ pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/, message: i18n.global.t('sys.phoneFormatError'), trigger: "blur" }]
};

/*** 用户导入参数 */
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
  url: import.meta.env.VITE_APP_BASE_API + "/system/user/importData"
});
// 列显隐信息
const columns = ref([
  { key: 0, label: `用户编号`, visible: true },
  { key: 1, label: `用户名称`, visible: true },
  { key: 2, label: `用户昵称`, visible: true },
  { key: 3, label: `部门`, visible: true },
  { key: 4, label: `手机号码`, visible: true },
  { key: 5, label: `状态`, visible: true },
  { key: 6, label: `创建时间`, visible: true }
]);

const data = reactive({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    userName: undefined,
    phonenumber: undefined,
    status: undefined,
    deptId: undefined
  },
  rules: {
    userName: [{ required: true, message: i18n.global.t('sys.userNameRequired'), trigger: "blur" }, { min: 2, max: 20, message: i18n.global.t('sys.userNameLength'), trigger: "blur" }],
    nickName: [{ required: true, message: i18n.global.t('sys.userNickRequired'), trigger: "blur" }],
    deptId: [{ required: true, message: i18n.global.t('sys.parentDeptRequired'), trigger: "change" }],
    password: [{ required: true, message: i18n.global.t('sys.userPasswordRequired'), trigger: "blur" }, { min: 5, max: 20, message: i18n.global.t('sys.userPasswordLength'), trigger: "blur" }, { pattern: /^[^<>"'|\\]+$/, message: i18n.global.t('sys.userPasswordIllegal'), trigger: "blur" }],
    email: [{ type: "email", message: i18n.global.t('sys.emailRequired'), trigger: ["blur", "change"] }],
    phonenumber: [{ pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/, message: i18n.global.t('sys.phoneRequired'), trigger: "blur" }]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 通过条件过滤节点  */
const filterNode = (value, data) => {
  if (!value) return true;
  return data.label.indexOf(value) !== -1;
};

/** 根据名称筛选部门树 */
watch(deptName, val => {
  proxy.$refs["deptTreeRef"].filter(val);
});

/** 查询用户列表 */
function getList() {
  loading.value = true;
  listUser(proxy.addDateRange(queryParams.value, dateRange.value)).then(res => {
    loading.value = false;
    userList.value = res.rows;
    total.value = res.total;
  });
};

/** 查询部门下拉树结构 */
function getDeptTree() {
  deptTreeSelect().then(response => {
    deptOptions.value = response.data;
    enabledDeptOptions.value = filterDisabledDept(JSON.parse(JSON.stringify(response.data)));
  });
};

/** 过滤禁用的部门 */
function filterDisabledDept(deptList) {
  return deptList.filter(dept => {
    if (dept.disabled) {
      return false;
    }
    if (dept.children && dept.children.length) {
      dept.children = filterDisabledDept(dept.children);
    }
    return true;
  });
};

/** 节点单击事件 */
function handleNodeClick(data) {
  queryParams.value.deptId = data.id;
  handleQuery();
};

function getDeptNameById(deptId) {
  if (deptId == null) {
    return '';
  }
  return splitPaneRef.value?.getDeptNameById(deptId) || '';
}

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
};

/** 重置按钮操作 */
function resetQuery() {
  dateRange.value = [];
  proxy.resetForm("queryRef");
  queryParams.value.deptId = undefined;
  proxy.$refs.deptTreeRef.setCurrentKey(null);
  handleQuery();
};

/** 删除按钮操作 */
function handleDelete(row) {
  const userIds = row.userId || ids.value;
  proxy.$modal.confirm(i18n.global.t('sys.deleteUserConfirm', {id: userIds})).then(function () {
    return delUser(userIds);
  }).then(() => {
    getList();
    proxy.$modal.msgSuccess(i18n.global.t('views.deleteSuccess'));
  }).catch(() => {});
};

/** 导出按钮操作 */
function handleExport() {
  proxy.download("system/user/export", {
    ...queryParams.value,
  },`user_${new Date().getTime()}.xlsx`);
};

/** 用户状态修改  */
function handleStatusChange(row) {
  let text = row.status === "0" ? i18n.global.t('sys.enable') : i18n.global.t('sys.disable');
  proxy.$modal.confirm(i18n.global.t('sys.roleStatusConfrim',{text: text, name: row.userName})).then(function () {
    return changeUserStatus(row.userId, row.status);
  }).then(() => {
    proxy.$modal.msgSuccess(text + i18n.global.t('sys.success'));
  }).catch(function () {
    row.status = row.status === "0" ? "1" : "0";
  });
};

/** 更多操作 */
function handleCommand(command, row) {
  switch (command) {
    case "handleResetPwd":
      handleResetPwd(row);
      break;
    case "handleAuthRole":
      handleAuthRole(row);
      break;
    default:
      break;
  }
};

/** 跳转角色分配 */
function handleAuthRole(row) {
  const userId = row.userId;
  router.push("/system/user-auth/role/" + userId);
};

/** 重置密码按钮操作 */
function handleResetPwd(row) {
  proxy.$prompt(i18n.global.t('sys.resetPasswordTip', {name: row.userName}), i18n.global.t('nav.confirm'), {
    confirmButtonText: i18n.global.t('views.confirm'),
    cancelButtonText: i18n.global.t('common.cancel'),
    closeOnClickModal: false,
    inputPattern: /^.{5,20}$/,
    inputErrorMessage: i18n.global.t('sys.userPasswordLength'),
    inputValidator: (value) => {
      if (/<|>|"|'|\||\\/.test(value)) {
        return i18n.global.t('sys.userPasswordIllegal');
      }
    },
  }).then(({ value }) => {
    resetUserPwd(row.userId, value).then(response => {
      proxy.$modal.msgSuccess(i18n.global.t('sys.resetPasswordSuccess', {password: value}));
    });
  }).catch(() => {});
};

/** 选择条数  */
function handleSelectionChange(selection) {
  ids.value = selection.map(item => item.userId);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 导入按钮操作 */
function handleImport() {
  upload.title = i18n.global.t("sys.userImport");
  upload.open = true;
};

/** 下载模板操作 */
function importTemplate() {
  proxy.download("system/user/importTemplate", {
  }, `user_template_${new Date().getTime()}.xlsx`);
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
  proxy.$alert("<div style='overflow: auto;overflow-x: hidden;max-height: 70vh;padding: 10px 20px 0;'>" + response.msg + "</div>", i18n.global.t('sys.importResult'), { dangerouslyUseHTMLString: true });
  getList();
};

/** 提交上传文件 */
function submitFileForm() {
  proxy.$refs["uploadRef"].submit();
};

/** 重置操作表单 */
function reset() {
  form.value = {
    userId: undefined,
    deptId: undefined,
    userName: undefined,
    nickName: undefined,
    password: undefined,
    phonenumber: undefined,
    email: undefined,
    sex: undefined,
    status: "0",
    remark: undefined,
    postIds: [],
    roleIds: []
  };
  proxy.resetForm("userRef");
};

/** 取消按钮 */
function cancel() {
  open.value = false;
  reset();
};

/** 新增按钮操作 */
function handleAdd() {
  reset();
  getUser().then(response => {
    postOptions.value = response.posts;
    roleOptions.value = response.roles;
    open.value = true;
    title.value = i18n.global.t('sys.addUser');
    form.value.password = initPassword.value;
  });
};

/** 修改按钮操作 */
function handleUpdate(row) {
  reset();
  const userId = row.userId || ids.value;
  getUser(userId).then(response => {
    form.value = response.data;
    postOptions.value = response.posts;
    roleOptions.value = response.roles;
    form.value.postIds = response.postIds;
    form.value.roleIds = response.roleIds;
    open.value = true;
    title.value = i18n.global.t('sys.editUser');
    form.password = "";
  });
};

/** 提交按钮 */
function submitForm() {
  proxy.$refs["userRef"].validate(valid => {
    if (valid) {
      if (form.value.userId != undefined) {
        updateUser(form.value).then(response => {
          proxy.$modal.msgSuccess(i18n.global.t('views.editSuccess'));
          open.value = false;
          getList();
        });
      } else {
        addUser(form.value).then(response => {
          proxy.$modal.msgSuccess(i18n.global.t('views.addSuccess'));
          const createdUser = {
            userId: response.userId,
            userName: response.userName || form.value.userName,
            nickName: form.value.nickName
          };
          open.value = false;
          getList();
          // 只有管理员（或包含 ai:config:add 权限的账户）才引导去创建 AI 配置
          if (userStore.roles.includes('admin') || userStore.permissions.includes('*:*:*') || userStore.permissions.includes('ai:config:add')) {
            confirmOpenAiConfig(createdUser);
          }
        });
      }
    }
  });
};

function confirmOpenAiConfig(user) {
  proxy.$modal.confirm('是否现在为该账号开通 AI 助手？未开通时该账号将无法使用 AI 悬浮助手，也不会产生独立额度统计。', '开通 AI 助手', {
    confirmButtonText: '立即开通',
    cancelButtonText: '稍后处理',
    type: 'warning'
  }).then(() => {
    router.push({
      path: '/system/ai/config',
      query: {
        openAdd: '1',
        userId: user.userId,
        userName: user.userName,
        nickName: user.nickName
      }
    });
  }).catch(() => {});
}

/** 新增部门 - 打开对话框 */
function handleAddDept() {
  deptForm.value = {
    deptId: undefined,
    parentId: undefined,
    deptName: undefined,
    orderNum: 0,
    leader: undefined,
    phone: undefined,
    email: undefined,
    status: "0"
  };
  proxy.resetForm("deptFormRef");
  listDept().then(response => {
    deptDialogDeptOptions.value = proxy.handleTree(response.data, "deptId");
  });
  deptDialogOpen.value = true;
  deptTitle.value = i18n.global.t('views.addDept');
}

/** 部门选择变更 - deptId 100 警告 */
function handleDeptSelect(val) {
  if (val === 100) {
    let countdown = 5;
    const msgContent = () => `当前选择的归属部门是物土智能，会导致管理员数据共享请谨慎选择!`;
    const instance = ElMessageBox.confirm(msgContent(), '警告', {
      confirmButtonText: `确认（${countdown}s）`,
      cancelButtonText: '取消',
      type: 'warning',
      distinguishCancelAndClose: true,
      confirmButtonClass: 'dept-warn-confirm-btn',
      beforeClose: (action, ins, done) => {
        if (action === 'confirm' && countdown > 0) return;
        done();
      }
    }).then(() => {
      // 用户确认，保持选择
    }).catch(() => {
      // 用户取消或关闭，撤回选择
      form.value.deptId = undefined;
    });
    // 倒计时逻辑
    const timer = setInterval(() => {
      countdown--;
      const btn = document.querySelector('.dept-warn-confirm-btn');
      const msgEl = document.querySelector('.el-message-box__message p');
      if (btn) btn.textContent = countdown > 0 ? `确认（${countdown}s）` : '确认';
      if (msgEl) msgEl.textContent = `当前选择的归属部门是物土智能，会导致管理员数据共享请谨慎选择!`;
      if (countdown <= 0) {
        clearInterval(timer);
        if (btn) btn.removeAttribute('disabled');
        if (btn) btn.classList.remove('is-disabled');
      }
    }, 1000);
    // 初始禁用确认按钮
    nextTick(() => {
      const btn = document.querySelector('.dept-warn-confirm-btn');
      if (btn) {
        btn.setAttribute('disabled', 'disabled');
        btn.classList.add('is-disabled');
      }
    });
  }
}

/** 新增部门 - 父部门变更时获取排序号 */
function handleDeptParentChange(deptId) {
  getMaxOrderNum(deptId).then(response => {
    deptForm.value.orderNum = response.data + 1;
  });
}

/** 新增部门 - 提交 */
function submitDeptForm() {
  proxy.$refs["deptFormRef"].validate(valid => {
    if (valid) {
      const newDeptName = deptForm.value.deptName;
      addDept(deptForm.value).then(response => {
        proxy.$modal.msgSuccess(i18n.global.t('views.addSuccess'));
        deptDialogOpen.value = false;
        // 刷新部门树并自动选中新部门
        getDeptTree();
        deptTreeSelect().then(res => {
          enabledDeptOptions.value = filterDisabledDept(JSON.parse(JSON.stringify(res.data)));
          // 在刷新后的树中找到新建的部门并自动选中
          const newDeptId = findDeptIdByName(res.data, newDeptName);
          if (newDeptId) {
            form.value.deptId = newDeptId;
          }
        });
      });
    }
  });
}

/** 在部门树中按名称查找部门ID */
function findDeptIdByName(tree, name) {
  for (const node of tree) {
    if (node.label === name) return node.id;
    if (node.children && node.children.length) {
      const found = findDeptIdByName(node.children, name);
      if (found) return found;
    }
  }
  return null;
}

getDeptTree();
getList();
</script>

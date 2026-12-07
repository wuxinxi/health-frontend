<template>
  <div class="app-container">
    <split-pane-layout @dept-change="handleDeptChange" ref="splitPaneRef">
      <template #right="{ selectedDept }">
        <el-col>
          <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" min-width="68px">
            <el-form-item :label="$t('forward.forwardStatus')" label-width="88px">
              <el-select v-model="queryParams.status" :placeholder="$t('common.status')" style="width: 105px"  clearable >
                 <el-option v-for="option in statusOptions" :key="option.value" :label="option.label" 
                  :value="option.value" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleQuery">{{ $t('common.search') }}</el-button>
              <el-button icon="Refresh" @click="resetQuery">{{ $t('common.reset') }}</el-button>
            </el-form-item>
          </el-form>

          <el-row :gutter="10" class="mb8">
            <el-col :span="1.5">
              <el-button type="primary" plain icon="Promotion" :disabled="multiple" @click="handleFoward"
                v-hasPermi="['health:forward:list']">{{ $t('forward.forward') }}</el-button>
            </el-col>
            <el-col :span="1.5">
              <el-button type="danger" plain icon="Edit" :disabled="multiple" @click="handleEdit"
                v-hasPermi="['health:forward:edit']">{{ $t('common.edit') }}</el-button>
            </el-col>
             <el-col :span="1.5">
              <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete"
                v-hasPermi="['health:forward:remove']">{{ $t('common.delete') }}</el-button>
            </el-col>
            <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
          </el-row>

          <el-table v-loading="loading" :data="forwardList" border @selection-change="handleSelectionChange">
            <el-table-column type="selection" width="55" align="center" />
            <el-table-column :label="$t('checkups.table.serialNumber')" align="center" type="index" width="60"
              v-if="false" />
            <el-table-column :label="$t('checkups.checkTypeLabel')" align="center" prop="checkType">
              <template #default="scope">
                <dict-tag :options="sys_health_check_type" :value="scope.row.checkType" />
              </template>
            </el-table-column>
            <el-table-column :label="$t('forward.messageType')" align="center" min-width="110">
              <template #default="scope">
                <el-tag :type="scope.row.sourceForwardId ? 'warning' : 'info'" size="small">
                  {{ $t(scope.row.sourceForwardId ? 'forward.aiSuggestion' : 'forward.checkupData') }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column :label="$t('forward.sourceRecordId')" prop="checkupId" align="center" min-width="130" />
            <el-table-column :label="$t('forwardPlatform.platformLabel')" align="center" prop="platformName" min-width="130" show-overflow-tooltip>
              <template #default="scope">
                <el-tag size="small" :type="scope.row.platformId ? 'primary' : 'info'">
                  {{ scope.row.platformName || (scope.row.platformId ? `#${scope.row.platformId}` : $t('forwardPlatform.defaultSignProtocol')) }}
                </el-tag>
              </template>
            </el-table-column>
             <el-table-column :label="$t('common.status')" align="center" prop="status">
              <template #default="scope">
                <el-tag :type="getStatusColor(scope.row.status)"  size="small">
                    {{ getStatusLabel(scope.row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column :label="$t('forward.log')" align="center" width="150" >
                <template #default="scope">
                    <el-tooltip :content="scope.row.errorMessage" placement='top'>
                        <sapn class="single_cell">{{ scope.row.errorMessage }}</sapn>
                    </el-tooltip>
                </template>
            </el-table-column>
            <el-table-column :label="$t('checkups.deviceIdLabel')" align="center" prop="deviceId" width="180"/>
            <el-table-column :label="$t('device.updateTime')" align="center" prop="updateTime" width="160">
              <template #default="scope">
                <span>{{ parseTime(scope.row.updateTime, '{y}-{m}-{d} {h}:{i}:{s}') }}</span>
              </template>
            </el-table-column>
               <el-table-column :label="$t('device.createTime')" align="center" prop="createTime" width="160">
              <template #default="scope">
                <span>{{ parseTime(scope.row.createTime, '{y}-{m}-{d} {h}:{i}:{s}') }}</span>
              </template>
            </el-table-column>
            <el-table-column :label="$t('device.dept')" align="center" prop="deptId"  min-width="150">
              <template #default="scope">
                <span class="single_cell">{{ getDeptNameById(scope.row.deptId) }}</span>
              </template>
            </el-table-column>
            <el-table-column :label="$t('views.operation')" align="center" class-name="small-padding fixed-width"
              width="150">
              <template #default="scope">
                <el-button link type="primary" icon="Edit" @click.native.stop="handleUpdate(scope.row)"
                  v-hasPermi="['health:checkups:edit']">{{ $t('common.edit') }}</el-button>
                <el-button link type="primary" icon="Delete" @click.native.stop="handleDelete(scope.row)"
                  v-hasPermi="['health:checkups:remove']">{{ $t('common.delete') }}</el-button>
              </template>
            </el-table-column>
          </el-table>

          <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
            :page-sizes="[10, 15, 20, 30, 50]"
            v-model:limit="queryParams.pageSize" @pagination="getList" />

        </el-col>
      </template>
    </split-pane-layout>

    <!-- 添加或修改体检记录主表对话框 -->
    <el-dialog :title="title" v-model="open" width="500px" append-to-body>
      <el-form ref="forwardsRef" :model="form" :rules="rules" min-width="80px">
          <el-form-item :label="$t('forward.forwardUrl')" prop="forwardUrl">
          <el-input v-model="form.forwardUrl" :placeholder="$t('forward.updateForwardUrl')" >
            <template #prefix>
                <el-icon :class="{'text-success': testStatus}"><Link /></el-icon>
            </template>
            <template #append>
                <el-button 
                    @click="testForwardUrl" 
                    :loading="testing" 
                    type="primary" 
                    size="small"
                    :disabled="!form.forwardUrl">
                      test
                </el-button>
            </template>
          </el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="isBatch ? submitBatchForm(form.forwardUrl): submitForm()">{{ $t('checkups.form.confirm') }}</el-button>
          <el-button @click="cancel">{{ $t('common.cancel') }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Checkups">
import { normalizeForwardStatus } from "@/utils/forwardPlatform";
import { getForwardFailedList, getForward, updateForward, deleteForward, batchEditForward, batchForward } from "@/api/health/forward";
import SplitPaneLayout from "@/components/SplitPaneLayout";
import i18n from '@/language';
import { ref } from "vue";
import { checkJsonApi } from "@/api/health/proxy";

const { proxy } = getCurrentInstance();
const { sys_health_check_type } = proxy.useDict('sys_health_check_type');

const forwardList = ref([]);
const open = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const title = ref("");

// 测试状态
const testing = ref(false);
const testStatus = ref(false);

const isBatch = ref(false)

const splitPaneRef = ref(null)

const statusOptions = ref([
  {
    label: i18n.global.t('forward.forwardSuccess'),
    value: 0,
    color: 'success',
  },
  {
    label: i18n.global.t('forward.forwarding'),
    value: -1,
    color: 'warning',
  },
  {
    label: i18n.global.t('forward.forwardFailed'),
    value: 1,
    color: 'danger',
  },
  {
    label: i18n.global.t('forward.deviceTypeError'),
    value: 2,
    color: 'info',
  }
]);

// 根据 status 获取标签文字
const getStatusLabel = (status) => {
  const match = statusOptions.value.find(item => item.value === normalizeForwardStatus(status));
  return match ? match.label : i18n.global.t('forward.unknownStatus');
};

// 根据 status 获取标签颜色
const getStatusColor = (status) => {
  const match = statusOptions.value.find(item => item.value === normalizeForwardStatus(status));
  return match ? match.color : 'default';
};

const data = reactive({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSizes:[15, 20, 30, 50],
    checkType: null,
    archiveName: null,
    deviceId: null,
    isValid: null,
    status: 1,
  },
  rules: {
    forwardUrl: [
      { required: true, message: i18n.global.t('device.forwardUrlRequired'), trigger: "change" }
    ],
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询体检记录主表列表 */
function getList() {
  loading.value = true;
  getForwardFailedList(queryParams.value).then(response => {
    forwardList.value = response.rows;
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
    checkType: null,
    deviceId: null,
    status: 1,
    recordId: null,
    archiveId: null,
    checkupId: null,
    deptId: null,
    forwardUrl: null,
    updateTime: null,
    createTime: null
  };
  proxy.resetForm("forwardsRef");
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

/** 修改按钮操作 */
function handleUpdate(row) {
  isBatch.value = false
  reset();
  const _id = row.id || ids.value
  getForward(_id).then(response => {
    form.value = response.data;
    open.value = true;
    title.value = i18n.global.t('views.edit');
  });
}

/** 提交按钮 */
function submitForm() {
  proxy.$refs["forwardsRef"].validate(valid => {
    if (valid) {
      if (form.value.id != null) {
        updateForward(form.value).then(response => {
          proxy.$modal.msgSuccess(i18n.global.t('views.editSuccess'));
          open.value = false;
          getList();
        });
      }
    }
  });
}

function submitBatchForm(newUrl) { 
   const _ids =  ids.value
   proxy.$refs["forwardsRef"].validate(valid => {
    if (valid) {
      batchEditForward({
        ids: _ids,
        forwardUrl: newUrl
      }).then((res) => {
         proxy.$modal.msgSuccess(i18n.global.t('views.editSuccess'));
         open.value = false;
        getList();
      })
    } else {
        proxy.$modal.msgError(i18n.global.t('device.forwardUrlRequired'))
    }
  });

}

function handleEdit() {
    reset()
    isBatch.value = true
    open.value = true;
    title.value = i18n.global.t('forward.batchUpdate');
}

/** 删除按钮操作 */
function handleDelete(row) {
  const _ids = row.id || ids.value;
  proxy.$modal.confirm(i18n.global.t('checkups.deleteConfirm', { id: _ids })).then(function () {
    return deleteForward(_ids);
  }).then(() => {
    getList();
    proxy.$modal.msgSuccess(i18n.global.t('views.deleteSuccess'));
  }).catch(() => { });
}

function handleFoward() {
 const _ids = ids.value;
 loading.value = true
 batchForward(_ids).then((res) => {
     loading.value = false
     getList();
     proxy.$modal.msgSuccess(i18n.global.t('forward.forwardTaskCompleted'))
 }).catch((e) => {
     loading.value = false
     proxy.$modal.msgError(i18n.global.t('forward.forwardTaskFailed'))
 })
}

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

getList();

/** 测试转发URL */
function testForwardUrl() {
  if (!form.value.forwardUrl) {
    proxy.$modal.msgError(i18n.global.t('device.forwardUrlRequired'));
    return;
  }
  
  testing.value = true;
  checkJsonApi(form.value.forwardUrl).then(result => {
    testing.value = false;
    if (result.ok) {
      testStatus.value = true;
      proxy.$modal.msgSuccess(i18n.global.t('device.testSuccess'));
    } else {
      testStatus.value = false;
      proxy.$modal.msgError(i18n.global.t('device.testFailedError', { error: result.error }));
    }
  }).catch(() => {
    testing.value = false;
    testStatus.value = false;
    proxy.$modal.msgError(i18n.global.t('device.testFailed'));
  });
}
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

.content-container {
  position: relative;
  width: 100%;
  /* Or a fixed width if needed */
  overflow: hidden;
  white-space: nowrap;
  /* Ensure text stays in one line */
}

.marquee-text {
  display: inline-block;
  white-space: nowrap;
  /* Initial position */
  transform: translateX(0);
  /* Transition will be added by JavaScript */
}

.content-cell {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  width: 100%;
  /* or a specific max-width if needed */
}

.single_cell {
  display: inline-block;
  width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  vertical-align: middle;
}
</style>

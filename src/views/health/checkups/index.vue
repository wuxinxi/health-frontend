<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item :label="getString('checkups.checkTypeLabel')" prop="checkType">
        <el-select v-model="queryParams.checkType" :placeholder="getString('checkups.checkTypePlaceholder')" style="width: 120px"  clearable >
          <el-option 
            v-for="dict in sys_health_check_type"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item :label="getString('checkups.deviceTypeLabel')" prop="deviceType">
        <el-input
          v-model="queryParams.deviceType"
          :placeholder="getString('checkups.deviceTypePlaceholder')"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item :label="getString('checkups.deviceIdLabel')" prop="deviceId">
        <el-input
          v-model="queryParams.deviceId"
          :placeholder="getString('checkups.deviceIdPlaceholder')"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item :label="getString('checkups.isValidLabel')" prop="isValid">
        <el-select v-model="queryParams.isValid" :placeholder="getString('checkups.isValidPlaceholder')" style="width: 100px;" clearable>
          <el-option
            v-for="dict in sys_data_status"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">{{ getString('common.search') }}</el-button>
        <el-button icon="Refresh" @click="resetQuery">{{ getString('common.reset') }}</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          v-if="false"
          type="primary"
          plain
          icon="Plus"
          @click="handleAdd"
          v-hasPermi="['health:checkups:add']"
        >{{ getString('common.add') }}</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="Edit"
          :disabled="single"
          @click="handleUpdate"
          v-hasPermi="['health:checkups:edit']"
        >{{ getString('common.edit') }}</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="Delete"
          :disabled="multiple"
          @click="handleDelete"
          v-hasPermi="['health:checkups:remove']"
        >{{ getString('common.delete') }}</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="Download"
          @click="handleExport"
          v-hasPermi="['health:checkups:export']"
        >{{ getString('common.export') }}</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="checkupsList" @selection-change="handleSelectionChange" @row-click="naviagateToDetail">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column :label="getString('checkups.table.serialNumber')" align="center" type="index" width="60"/>
      <el-table-column :label="getString('views.name')" align="center" prop="archiveName" width="100">
        <template #default="scope">
          <span class="name-link" @click.stop="navigateToHistory(scope.row)">
            {{ scope.row.archiveName }}
          </span>
        </template>
      </el-table-column>
      <el-table-column :label="getString('checkups.table.content')" align="center" prop="content" />
      <el-table-column :label="getString('checkups.checkTypeLabel')" align="center" prop="checkType">
        <template #default="scope">
          <dict-tag :options="sys_health_check_type" :value="scope.row.checkType"/>
        </template>
      </el-table-column>
      <el-table-column :label="getString('checkups.deviceTypeLabel')" align="center" prop="deviceType" v-if="false"/>
      <el-table-column :label="getString('checkups.deviceIdLabel')" align="center" prop="deviceId" />
      <el-table-column :label="getString('checkups.isValidLabel')" align="center" prop="isValid">
        <template #default="scope">
          <dict-tag :options="sys_data_status" :value="scope.row.isValid"/>
        </template>
      </el-table-column>
      <el-table-column :label="getString('checkups.table.checkupDate')" align="center" prop="checkupDate" width="180">
        <template #default="scope">
          <span>{{ parseTime(scope.row.checkupDate, '{y}-{m}-{d} {h}:{m}:{s}') }}</span>
        </template>
      </el-table-column>
      <el-table-column :label="getString('views.operation')" align="center" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="primary" icon="Edit" @click.native.stop="handleUpdate(scope.row)" v-hasPermi="['health:checkups:edit']">{{ getString('common.edit') }}</el-button>
          <el-button link type="primary" icon="Delete" @click.native.stop="handleDelete(scope.row)" v-hasPermi="['health:checkups:remove']">{{ getString('common.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    
    <pagination
      v-show="total>0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 添加或修改体检记录主表对话框 -->
    <el-dialog :title="title" v-model="open" width="500px" append-to-body>
      <el-form ref="checkupsRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item :label="getString('checkups.form.contentLabel')" prop="content">
          <el-input v-model="form.content" type="text" :placeholder="getString('checkups.form.contentPlaceholder')" disabled/>
        </el-form-item>
        <el-form-item :label="getString('checkups.checkTypeLabel')" prop="checkType">
          <el-select v-model="form.checkType" :placeholder="getString('checkups.checkTypePlaceholder')" disabled>
            <el-option
              v-for="dict in sys_health_check_type"
              :key="dict.value"
              :label="dict.label"
              :value="dict.value"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="getString('checkups.deviceTypeLabel')" prop="deviceType">
          <el-input v-model="form.deviceType" :placeholder="getString('checkups.deviceTypePlaceholder')"  disabled/>
        </el-form-item>
        <el-form-item :label="getString('checkups.deviceIdLabel')" prop="deviceId">
          <el-input v-model="form.deviceId" :placeholder="getString('checkups.deviceIdPlaceholder')"  disabled/>
        </el-form-item>
        <el-form-item :label="getString('checkups.isValidLabel')" prop="isValid">
          <el-select v-model="form.isValid" :placeholder="getString('checkups.form.isValidPlaceholder')">
            <el-option
              v-for="dict in sys_data_status"
              :key="dict.value"
              :label="dict.label"
              :value="parseInt(dict.value)"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="getString('checkups.form.checkupDateLabel')" prop="checkupDate">
          <el-date-picker clearable disabled
            v-model="form.checkupDate"
            type="datetime"
            value-format="YYYY-MM-DD HH:mm:ss"
            :placeholder="getString('checkups.form.checkupDatePlaceholder')">
          </el-date-picker>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">{{ getString('checkups.form.confirm') }}</el-button>
          <el-button @click="cancel">{{ getString('common.cancel') }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Checkups">
import { getString } from '@/language';
import { addCheckups, delCheckups, getCheckups, listCheckups, updateCheckups } from "@/api/health/checkups";
import { getCheckupDetailPath } from '@/config/checkupRoutes'

const { proxy } = getCurrentInstance();
const { sys_health_check_type, sys_data_status } = proxy.useDict('sys_health_check_type', 'sys_data_status');

const checkupsList = ref([]);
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
    checkType: null,
    deviceType: null,
    deviceId: null,
    isValid: null,
  },
  rules: {
    checkType: [
      { required: true, message: getString('checkups.rules.checkTypeRequired'), trigger: "change" }
    ],
    deviceType: [
      { required: true, message: getString('checkups.rules.deviceTypeRequired'), trigger: "blur" }
    ],
    deviceId: [
      { required: true, message: getString('checkups.rules.deviceIdRequired'), trigger: "blur" }
    ],
    checkupDate: [
      { required: true, message: getString('checkups.rules.checkupDateRequired'), trigger: "blur" }
    ],
  }
});

const { queryParams, form, rules } = toRefs(data);

function naviagateToDetail(row) {
  const id = row.checkupId
  const archiveId = btoa(row.archiveId)
  const userId = btoa(row.userId)
  const checkType = row.checkType

  const routePath = getCheckupDetailPath(checkType, id)
  if (!routePath) {
    proxy.$modal.msgError(getString('checkups.unknownCheckupType'))
    return
  }
  
  proxy.$router.push({
    path: routePath, 
    query: { USER: userId, ARCHIVE: archiveId }
  })
}

function navigateToHistory(row) {
  const userId = row.userId
  proxy.$router.push({
    path: `/history/checkups/${userId}`,
  })
}

/** 查询体检记录主表列表 */
function getList() {
  loading.value = true;
  listCheckups(queryParams.value).then(response => {
    checkupsList.value = response.rows;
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
    checkupId: null,
    content: null,
    checkType: null,
    deviceType: null,
    deviceId: null,
    isValid: null,
    archiveId: null,
    deptId: null,
    userId: null,
    checkupDate: null,
    createTime: null
  };
  proxy.resetForm("checkupsRef");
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
  ids.value = selection.map(item => item.checkupId);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
}

/** 新增按钮操作 */
function handleAdd() {
  reset();
  open.value = true;
  title.value = getString('checkups.addTitle');
}

/** 修改按钮操作 */
function handleUpdate(row) {
  reset();
  const _checkupId = row.checkupId || ids.value
  getCheckups(_checkupId).then(response => {
    form.value = response.data;
    open.value = true;
    title.value = getString('checkups.editTitle');
  });
}

/** 提交按钮 */
function submitForm() {
  proxy.$refs["checkupsRef"].validate(valid => {
    if (valid) {
      if (form.value.checkupId != null) {
        updateCheckups(form.value).then(response => {
          proxy.$modal.msgSuccess(getString('views.editSuccess'));
          open.value = false;
          getList();
        });
      } else {
        addCheckups(form.value).then(response => {
          proxy.$modal.msgSuccess(getString('views.addSuccess'));
          open.value = false;
          getList();
        });
      }
    }
  });
}

/** 删除按钮操作 */
function handleDelete(row) {
  const _checkupIds = row.checkupId || ids.value;
  proxy.$modal.confirm(getString('checkups.deleteConfirm', { 0: _checkupIds })).then(function() {
    return delCheckups(_checkupIds);
  }).then(() => {
    getList();
    proxy.$modal.msgSuccess(getString('views.deleteSuccess'));
  }).catch(() => {});
}

/** 导出按钮操作 */
function handleExport() {
  proxy.download('health/checkups/export', {
    ...queryParams.value
  }, `checkups_${new Date().getTime()}.xlsx`)
}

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
</style>

<template>
  <div class="app-container">
    <split-pane-layout @dept-change="handleDeptChange" ref="splitPaneRef">
      <template #right="{ selectedDept }">
        <el-col>
          <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" min-width="68px">
            <el-form-item :label="$t('checkups.checkTypeLabel')" prop="checkType" label-width="88px">
              <el-select v-model="queryParams.checkType" :placeholder="$t('checkups.checkTypePlaceholder')"
                style="width: 120px" clearable>
                <el-option v-for="dict in sys_health_check_type" :key="dict.value" :label="dict.label"
                  :value="dict.value" />
              </el-select>
            </el-form-item>
            <el-form-item :label="$t('common.dataStatus')">
              <el-select v-model="queryParams.status" :placeholder="$t('common.status')" style="width: 105px"  clearable >
                 <el-option v-for="option in statusOptions" :key="option.value" :label="option.label"
                  :value="option.value" />
              </el-select>
            </el-form-item>
            <el-form-item :label="$t('user.name')" prop="archiveName">
              <el-input v-model="queryParams.archiveName" :placeholder="$t('views.pleaseEnterName')" clearable
                @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('checkups.deviceIdLabel')" prop="deviceId">
              <el-input v-model="queryParams.deviceId" :placeholder="$t('checkups.deviceIdPlaceholder')" clearable
                @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('checkups.isValidLabel')" prop="isValid">
              <el-select v-model="queryParams.isValid" :placeholder="$t('checkups.isValidPlaceholder')"
                style="width: 100px;" clearable>
                <el-option v-for="dict in sys_data_status" :key="dict.value" :label="dict.label" :value="dict.value" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleQuery">{{ $t('common.search') }}</el-button>
              <el-button icon="Refresh" @click="resetQuery">{{ $t('common.reset') }}</el-button>
            </el-form-item>
          </el-form>

          <el-row :gutter="10" class="mb8">
            <el-col :span="1.5">
              <el-button v-if="false" type="primary" plain icon="Plus" @click="handleAdd"
                v-hasPermi="['health:checkups:add']">{{ $t('common.add') }}</el-button>
            </el-col>
            <el-col :span="1.5">
              <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate"
                v-hasPermi="['health:checkups:edit']">{{ $t('common.edit') }}</el-button>
            </el-col>
            <el-col :span="1.5">
              <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete"
                v-hasPermi="['health:checkups:remove']">{{ $t('common.delete') }}</el-button>
            </el-col>
            <el-col :span="1.5">
              <el-button type="warning" plain icon="Download" @click="handleExport"
                v-hasPermi="['health:checkups:export']">{{ $t('common.export') }}</el-button>
            </el-col>
            <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
          </el-row>

          <el-table v-loading="loading" :data="checkupsList" border @selection-change="handleSelectionChange"
            @row-click="naviagateToDetail">
            <el-table-column type="selection" width="55" align="center" />
            <el-table-column :label="$t('checkups.table.serialNumber')" align="center" type="index" width="60"
              v-if="false" />
            <el-table-column :label="$t('views.name')" align="center" prop="archiveName" width="100">
              <template #default="scope">
                <span class="name-link" @click.stop="navigateToReport(scope.row)">
                  {{ scope.row.archiveName }}
                </span>
              </template>
            </el-table-column>
            <el-table-column :label="$t('views.gender')" align="center" prop="gender" width="80">
              <template #default="scope">
                <dict-tag :options="sys_user_sex" :value="scope.row.gender" />
              </template>
            </el-table-column>
            <el-table-column :label="$t('checkups.table.content')" align="center"  min-width="150">
              <template #default="scope">
                <el-tooltip :content="getContentSummary(scope.row.content)" placement='right'>
                  <div v-if="scope.row.content" class="content-container" :class="getContentStatusClass(scope.row)"
                    @mouseenter="startMarquee(scope.$index, scope.row.content)" @mouseleave="stopMarquee(scope.$index)">
                    <div class="marquee-text" :ref="el => { if (el) marqueeRefs[scope.$index] = el }">
                      {{ getContentSummary(scope.row.content) }}
                    </div>
                  </div>
                  <div v-else>{{ scope.row.content }}</div>
                </el-tooltip>
              </template>
            </el-table-column>
            <el-table-column :label="$t('checkups.checkTypeLabel')" align="center" prop="checkType">
              <template #default="scope">
                <dict-tag :options="sys_health_check_type" :value="scope.row.checkType" />
              </template>
            </el-table-column>
            <el-table-column :label="$t('checkups.deviceTypeLabel')" align="center" prop="deviceType" v-if="false" />
            <el-table-column :label="$t('checkups.deviceIdLabel')" align="center" prop="deviceId" width="180">
              <template #default="scope">
                <span class="device-link" @click.stop="navigateToDevice(scope.row)">
                  {{ scope.row.deviceId }}
                </span>
              </template>
            </el-table-column>

            <el-table-column :label="$t('checkups.isValidLabel')" align="center" prop="isValid" width="80">
              <template #default="scope">
                <dict-tag style="cursor: pointer;" :options="sys_data_status" :value="scope.row.isValid" @click.stop="setDataValidity(scope.row)"/>
              </template>
            </el-table-column>
            <el-table-column :label="$t('checkups.table.checkupDate')" align="center" prop="checkupDate" width="160">
              <template #default="scope">
                <span>{{ parseTime(scope.row.checkupDate, '{y}-{m}-{d} {h}:{i}:{s}') }}</span>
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
      <el-form ref="checkupsRef" :model="form" :rules="rules" min-width="80px">
        <el-form-item :label="$t('checkups.form.contentLabel')" prop="content" v-if="false">
          <el-input v-model="form.content" type="text" :placeholder="$t('checkups.form.contentPlaceholder')" disabled />
        </el-form-item>
        <el-form-item :label="$t('checkups.checkTypeLabel')" prop="checkType">
          <el-select v-model="form.checkType" :placeholder="$t('checkups.checkTypePlaceholder')" disabled>
            <el-option v-for="dict in sys_health_check_type" :key="dict.value" :label="dict.label"
              :value="dict.value"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('checkups.deviceTypeLabel')" prop="deviceType" v-if="false">
          <el-input v-model="form.deviceType" :placeholder="$t('checkups.deviceTypePlaceholder')" disabled />
        </el-form-item>
        <el-form-item :label="$t('checkups.deviceIdLabel')" prop="deviceId">
          <el-input v-model="form.deviceId" :placeholder="$t('checkups.deviceIdPlaceholder')" disabled />
        </el-form-item>
        <el-form-item :label="$t('checkups.isValidLabel')" prop="isValid">
          <el-select v-model="form.isValid" :placeholder="$t('checkups.form.isValidPlaceholder')">
            <el-option v-for="dict in sys_data_status" :key="dict.value" :label="dict.label"
              :value="parseInt(dict.value)"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('checkups.form.checkupDateLabel')" prop="checkupDate">
          <el-date-picker clearable disabled v-model="form.checkupDate" type="datetime"
            value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('checkups.form.checkupDatePlaceholder')">
          </el-date-picker>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">{{ $t('checkups.form.confirm') }}</el-button>
          <el-button @click="cancel">{{ $t('common.cancel') }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Checkups">
import { addCheckups, delCheckups, getCheckups, listCheckups, updateCheckups } from "@/api/health/checkups";
import SplitPaneLayout from "@/components/SplitPaneLayout";
import { getCheckupDetailPath } from '@/config/checkupRoutes';
import i18n from '@/language';
import { getContentStatusClass, getContentSummary } from '@/utils/checkups';
import { InfoFilled } from '@element-plus/icons-vue';
import { ElMessageBox } from 'element-plus';
import { markRaw } from 'vue';

const { proxy } = getCurrentInstance();
const { sys_health_check_type, sys_data_status, sys_user_sex } = proxy.useDict('sys_health_check_type', 'sys_data_status', 'sys_user_sex');

const checkupsList = ref([]);
const open = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const title = ref("");

const splitPaneRef = ref(null)

const statusOptions = ref([
  {
    label: i18n.global.t('common.dataNormal'),
    value: 0,
  },
  {
    label: i18n.global.t('common.dataException'),
    value: -1,
  },
  {
    label: i18n.global.t('common.unknown'),
    value: 2,
  }
]);

const data = reactive({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 15,
    pageSizes:[15, 20, 30, 50],
    checkType: null,
    archiveName: null,
    deviceId: null,
    isValid: null,
    status: null,
  },
  rules: {
    checkType: [
      { required: true, message: i18n.global.t('checkups.rules.checkTypeRequired'), trigger: "change" }
    ],
    deviceId: [
      { required: true, message: i18n.global.t('checkups.rules.deviceIdRequired'), trigger: "blur" }
    ],
    checkupDate: [
      { required: true, message: i18n.global.t('checkups.rules.checkupDateRequired'), trigger: "blur" }
    ],
  }
});

const { queryParams, form, rules } = toRefs(data);

const marqueeRefs = ref({});

function startMarquee(index) {
  const textElement = marqueeRefs.value[index];
  if (!textElement) return;

  // Clear any existing animation for this element
  stopMarquee(index);

  // Use requestAnimationFrame to ensure layout is updated before calculating width
  requestAnimationFrame(() => {
    const containerWidth = textElement.parentElement.offsetWidth;
    const textWidth = textElement.scrollWidth;

    if (textWidth > containerWidth) {
      const scrollDistance = textWidth - containerWidth;
      const duration = scrollDistance * 30; // Adjust duration for speed

      // Set initial position and transition
      textElement.style.transition = 'none';
      textElement.style.transform = 'translateX(0)';

      // Force reflow
      textElement.offsetHeight;

      // Start the animation
      textElement.style.transition = `transform ${duration}ms linear`;
      textElement.style.transform = `translateX(-${scrollDistance}px)`;
    }
  });
}

function stopMarquee(index) {
  const textElement = marqueeRefs.value[index];
  if (textElement) {
    // Stop animation and reset position immediately
    textElement.style.transition = 'none';
    textElement.style.transform = 'translateX(0)';
  }
}

/**
 * 设置数据有效性
 */
function setDataValidity(row) {
  const isValid = row.isValid === 0
  let msg = i18n.global.t('info.setValidData')
  if (isValid) {
    msg = i18n.global.t('info.setInvalidData')
  }
  ElMessageBox.confirm(i18n.global.t(msg), i18n.global.t('nav.confirm'), {
    confirmButtonText: i18n.global.t('views.confirm'),
    cancelButtonText: i18n.global.t('views.cancel'),
    type: 'info',
    icon: markRaw(InfoFilled),
  }).then(() => {
    const item = {
      checkupId: row.checkupId,
      isValid: isValid ? 1 : 0,
    }
    updateCheckups(item).then(response => {
          proxy.$modal.msgSuccess(i18n.global.t('views.editSuccess'));
          getList();
        });
  }).catch(() => { });
}

function naviagateToDetail(row) {
  if (window.getSelection().toString() !== "") {
    return
  }
  
  const id = row.checkupId
  const archiveId = btoa(row.archiveId)
  const userId = btoa(row.userId)
  const deviceType = btoa(row.deviceType)
  const checkType = row.checkType

  const routePath = getCheckupDetailPath(checkType, id)
  if (!routePath) {
    proxy.$modal.msgError(i18n.global.t('checkups.unknownCheckupType'))
    return
  }

  proxy.$router.push({
    path: routePath,
    query: { USER: userId, ARCHIVE: archiveId, DEVICE_TYPE: deviceType }
  })
}

function navigateToHistory(row) {
  const id = row.archiveId
  const userId = row.userId
  proxy.$router.push({
    path: `/history/checkups/${id}/${userId}`,
  })
}

function navigateToReport(row) {
  const id = row.archiveId
  proxy.$router.push({
    path: `/archive/report/${id}`,
  })
}

function navigateToDevice(row) {
  const deviceId = row.deviceId
  proxy.$router.push({
    path: `/devices/device`,
    query: { deviceId: deviceId }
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
    archiveName: null,
    deviceId: null,
    isValid: null,
    status: null,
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
  title.value = i18n.global.t('checkups.addTitle');
}

/** 修改按钮操作 */
function handleUpdate(row) {
  reset();
  const _checkupId = row.checkupId || ids.value
  getCheckups(_checkupId).then(response => {
    form.value = response.data;
    open.value = true;
    title.value = i18n.global.t('checkups.editTitle');
  });
}

/** 提交按钮 */
function submitForm() {
  proxy.$refs["checkupsRef"].validate(valid => {
    if (valid) {
      if (form.value.checkupId != null) {
        updateCheckups(form.value).then(response => {
          proxy.$modal.msgSuccess(i18n.global.t('views.editSuccess'));
          open.value = false;
          getList();
        });
      } else {
        addCheckups(form.value).then(response => {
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
  const _checkupIds = row.checkupId || ids.value;
  proxy.$modal.confirm(i18n.global.t('checkups.deleteConfirm', { id: _checkupIds })).then(function () {
    return delCheckups(_checkupIds);
  }).then(() => {
    getList();
    proxy.$modal.msgSuccess(i18n.global.t('views.deleteSuccess'));
  }).catch(() => { });
}

/** 导出按钮操作 */
function handleExport() {
  proxy.download('health/checkups/export', {
    ...queryParams.value
  }, `checkups_${new Date().getTime()}.xlsx`)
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

</script>

<style scoped>
.name-link, .device-link {
  cursor: pointer;
  color: #409EFF;
  text-decoration: none;
}

.name-link:hover, .device-link:hover {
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

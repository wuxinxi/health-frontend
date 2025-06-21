<template>
  <div class="app-container">
    <el-row :gutter="20">
      <splitpanes :horizontal="appStore.device === 'mobile'" class="default-theme">
        <!-- 部门数据 -->
        <pane size="11">
          <el-col>
            <div class="head-container">
              <el-input v-model="deptName" placeholder="请输入部门名称" clearable prefix-icon="Search"
                style="margin-bottom: 20px" />
            </div>
            <div class="head-container">
              <el-tree :data="deptOptions" :props="{ label: 'label', children: 'children' }"
                :expand-on-click-node="false" :filter-node-method="filterNode" ref="deptTreeRef" node-key="id"
                highlight-current default-expand-all @node-click="handleNodeClick" />
            </div>
          </el-col>
        </pane>

        <!-- 用户数据 -->
        <pane size="89">
          <el-col>
            <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" min-width="68px">
              <el-form-item :label="$t('device.deviceId')" prop="deviceId">
                <el-input v-model="queryParams.deviceId" :placeholder="$t('device.enterDeviceId')" clearable
                  @keyup.enter="handleQuery" />
              </el-form-item>
              <el-form-item :label="$t('common.status')" prop="status">
                <el-select v-model="queryParams.status" :placeholder="$t('device.selectStatus')" clearable
                  style="width: 100px;">
                  <el-option v-for="dict in sys_normal_disable" :key="dict.value" :label="dict.label"
                    :value="dict.value" />
                </el-select>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" icon="Search" @click="handleQuery">{{ $t('common.search') }}</el-button>
                <el-button icon="Refresh" @click="resetQuery">{{ $t('common.reset') }}</el-button>
              </el-form-item>
            </el-form>

            <el-row :gutter="10" class="mb8">
              <el-col :span="1.5">
                <el-button type="primary" plain icon="Plus" @click="handleAdd"
                  v-hasPermi="['health:device:add']">{{ $t('common.add') }}</el-button>
              </el-col>
              <el-col :span="1.5">
                <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate"
                  v-hasPermi="['health:device:edit']">{{ $t('common.edit') }}</el-button>
              </el-col>
              <el-col :span="1.5">
                <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete"
                  v-hasPermi="['health:device:remove']">{{ $t('common.delete') }}</el-button>
              </el-col>
              <el-col :span="1.5">
                <el-button type="warning" plain icon="Download" @click="handleExport"
                  v-hasPermi="['health:device:export']">{{ $t('common.export') }}</el-button>
              </el-col>
              <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
            </el-row>

            <el-table v-loading="loading" :data="deviceList" border @selection-change="handleSelectionChange">
              <el-table-column type="selection" width="55" align="center" />
              <el-table-column :label="$t('views.serialNumber')" align="center" type="index" width="60" v-if="false"/>
              <el-table-column :label="$t('checkups.deviceTypeLabel')" align="center" prop="deviceType" width="180">
                <template #default="scope">
                  <dict-tag :options="sys_device_type" :value="scope.row.deviceType" />
                </template>
              </el-table-column>
              <el-table-column :label="$t('device.deviceId')" align="center" prop="deviceId" width="180"/>
              <el-table-column :label="$t('device.wearableFlag')" align="center" prop="wearableFlag" width="80">
                <template #default="scope">
                  <span>{{ scope.row.wearableFlag ? $t('common.yes') : $t('common.no') }}</span>
                </template>
              </el-table-column>
              <el-table-column :label="$t('device.deviceFactoryName')" align="center" prop="deviceFactoryName" width="200" />
              <el-table-column :label="$t('device.deviceModelName')" align="center" prop="deviceModelName" />
              <el-table-column :label="$t('device.inputDept')" align="center" prop="deptId" >
                <template #default="scope">
                  <span>{{ getDeptNameById(scope.row.deptId) }}</span>
                </template>
              </el-table-column>
              <el-table-column :label="$t('device.remark')" align="center" prop="remark" show-overflow-tooltip v-if="false" />
              <el-table-column :label="$t('common.status')" align="center" prop="status">
                <template #default="scope">
                  <dict-tag :options="sys_normal_disable" :value="scope.row.status" />
                </template>
              </el-table-column>
              <el-table-column :label="$t('device.createTime')" align="center" prop="createTime" width="180">
                <template #default="scope">
                  <span>{{ parseTime(scope.row.createTime, '{y}-{m}-{d} {h}:{m}:{s}') }}</span>
                </template>
              </el-table-column>
              <el-table-column :label="$t('device.updateTime')" align="center" prop="updateTime" width="180">
                <template #default="scope">
                  <span>{{ parseTime(scope.row.updateTime, '{y}-{m}-{d} {h}:{m}:{s}') }}</span>
                </template>
              </el-table-column>
              <el-table-column :label="$t('views.operation')" align="center" class-name="small-padding fixed-width">
                <template #default="scope">
                  <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)"
                    v-hasPermi="['health:device:edit']">{{ $t('common.edit') }}</el-button>
                  <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)"
                    v-hasPermi="['health:device:remove']">{{ $t('common.delete') }}</el-button>
                </template>
              </el-table-column>
            </el-table>

            <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize"
              @pagination="getList" />
          </el-col>
        </pane>
      </splitpanes>
    </el-row>

    <!-- 添加或修改设备管理对话框 -->
    <el-dialog :title="title" v-model="open" width="500px" append-to-body>
      <el-form ref="deviceRef" :model="form" :rules="rules" min-width="80px">
        <el-form-item :label="$t('device.deviceId')" prop="deviceId">
          <el-input v-model="form.deviceId" :placeholder="$t('device.enterDeviceId')" :disabled="form.id != null" />
        </el-form-item>
        <el-form-item :label="$t('common.status')" prop="status">
          <el-select v-model="form.status" :placeholder="$t('device.selectStatus')">
            <el-option v-for="dict in sys_normal_disable" :key="dict.value" :label="dict.label"
              :value="parseInt(dict.value)"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('device.remark')" prop="remark">
          <el-input v-model="form.remark" type="textarea" :placeholder="$t('checkups.form.contentPlaceholder')" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">{{ $t('views.confirm') }}</el-button>
          <el-button @click="cancel">{{ $t('common.cancel') }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Device">
import { addDevice, delDevice, getDevice, listDevice, updateDevice } from "@/api/health/device";
import { deptTreeSelect } from "@/api/system/user";
import i18n from "@/language";
import useAppStore from '@/store/modules/app';
import { Pane, Splitpanes } from "splitpanes";
import "splitpanes/dist/splitpanes.css";

const appStore = useAppStore()
const deptName = ref("");
const deptOptions = ref(undefined);
const enabledDeptOptions = ref(undefined);

const { proxy } = getCurrentInstance();
const { sys_normal_disable } = proxy.useDict('sys_normal_disable');
const { sys_device_type } = proxy.useDict('sys_device_type');

const deviceList = ref([]);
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
    deviceId: null,
    status: null,
  },
  rules: {
    deviceId: [
      { required: true, message: i18n.global.t('device.deviceIdRequired'), trigger: "blur" },
      { min: 8, message: i18n.global.t('device.deviceIdMinLength') },
      { max: 20, message: i18n.global.t('device.deviceIdMaxLength') },
    ],
    status: [
      { required: true, message: i18n.global.t('device.statusRequired'), trigger: "change" }
    ],
  }
});

const { queryParams, form, rules } = toRefs(data);

function getDeptNameById(deptId) {
  if (deptId == null) {
    return '0';
  }
  console.log(Array.isArray(deptOptions.value))
  const node = findNodeById(deptOptions.value, deptId);
  if (node) {
    return node.label;
  }
  return deptId;
}

/**
 * 在树形结构中查找特定 ID 的节点
 * @param {Object|Array} tree - 树形结构数据（单个节点或节点数组）
 * @param {number} targetId - 要查找的目标 ID
 * @returns {Object|null} - 找到的节点，如果没找到则返回 null
 */
 function findNodeById(tree, targetId) {
  if (Array.isArray(tree)) {
    for (const node of tree) {
      const result = findNodeById(node, targetId);
      if (result) return result;
    }
    return null;
  }

  if (typeof tree === 'object' && tree !== null) {
    if (tree.id === targetId) {
      return tree;
    }
    
    if (tree.children && tree.children.length > 0) {
      for (const child of tree.children) {
        const result = findNodeById(child, targetId);
        if (result) return result;
      }
    }
  }
  
  return null;
}


/** 通过条件过滤节点  */
const filterNode = (value, data) => {
  if (!value) return true;
  return data.label.indexOf(value) !== -1;
};

/** 根据名称筛选部门树 */
watch(deptName, val => {
  proxy.$refs["deptTreeRef"].filter(val);
});

/** 节点单击事件 */
function handleNodeClick(data) {
  queryParams.value.deptId = data.id;
  handleQuery();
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

/** 查询设备管理列表 */
function getList() {
  loading.value = true;
  listDevice(queryParams.value).then(response => {
    deviceList.value = response.rows;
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
    deviceId: null,
    status: null,
    remark: null,
    deptId: null,
    userId: null,
    createTime: null,
    updateTime: null
  };
  proxy.resetForm("deviceRef");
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
  open.value = true;
  title.value = i18n.global.t('device.addDevice');
}

/** 修改按钮操作 */
function handleUpdate(row) {
  reset();
  const _id = row.id || ids.value
  getDevice(_id).then(response => {
    form.value = response.data;
    open.value = true;
    title.value = i18n.global.t('device.editDevice');
  });
}

/** 提交按钮 */
function submitForm() {
  proxy.$refs["deviceRef"].validate(valid => {
    if (valid) {
      if (form.value.id != null) {
        updateDevice(form.value).then(response => {
          proxy.$modal.msgSuccess(i18n.global.t('device.editSuccess'));
          open.value = false;
          getList();
        });
      } else {
        addDevice(form.value).then(response => {
          proxy.$modal.msgSuccess(i18n.global.t('device.addSuccess'));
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
  proxy.$modal.confirm(i18n.global.t('device.deleteConfirm', { id: _ids })).then(function () {
    return delDevice(_ids);
  }).then(() => {
    getList();
    proxy.$modal.msgSuccess(i18n.global.t('device.deleteSuccess'));
  }).catch(() => { });
}

/** 导出按钮操作 */
function handleExport() {
  proxy.download('health/device/export', {
    ...queryParams.value
  }, `device_${new Date().getTime()}.xlsx`)
}

getDeptTree();
getList();
</script>

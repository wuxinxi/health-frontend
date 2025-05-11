<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item :label="getString('views.idCard')" prop="idCard">
        <el-input
          v-model="queryParams.idCard"
          :placeholder="getString('views.pleaseEnter') + getString('views.idCard')"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item :label="getString('views.name')" prop="name">
        <el-input
          v-model="queryParams.name"
          :placeholder="getString('views.pleaseEnter') + getString('views.name')"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item :label="getString('views.phone')" prop="selfPhone">
        <el-input
          v-model="queryParams.selfPhone"
          :placeholder="getString('views.pleaseEnterPhone')"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">{{ getString('views.search') }}</el-button>
        <el-button icon="Refresh" @click="resetQuery">{{ getString('views.reset') }}</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="Plus"
          @click="handleAdd"
          v-hasPermi="['health:archive:add']"
        >{{ getString('views.add') }}</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="Edit"
          :disabled="single"
          @click="handleUpdate"
          v-hasPermi="['health:archive:edit']"
        >{{ getString('views.edit') }}</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="Delete"
          :disabled="multiple"
          @click="handleDelete"
          v-hasPermi="['health:archive:remove']"
        >{{ getString('views.delete') }}</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="Download"
          @click="handleExport"
          v-hasPermi="['health:archive:export']"
        >{{ getString('views.export') }}</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="archiveList" @selection-change="handleSelectionChange" @row-click="navigateToProfile">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column :label="getString('views.serialNumber')" align="center" type="index" width="60"/>
      <el-table-column label="ID" align="center" prop="id" v-if="false"/>
      <el-table-column :label="getString('views.name')" align="center" prop="name" />
      <el-table-column :label="getString('views.gender')" align="center" prop="gender">
        <template #default="scope">
          <dict-tag :options="sys_user_sex" :value="scope.row.gender"/>
        </template>
      </el-table-column>
      <el-table-column :label="getString('views.idCard')" align="center" prop="idCard" />
      <el-table-column :label="getString('views.phone')" align="center" prop="selfPhone" />
      <el-table-column :label="getString('views.operation')" align="center" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="primary" icon="Edit" @click.native.stop="handleUpdate(scope.row)" v-hasPermi="['health:archive:edit']">{{ getString('views.edit') }}</el-button>
          <el-button link type="primary" icon="Delete" @click.native.stop="handleDelete(scope.row)" v-hasPermi="['health:archive:remove']">{{ getString('views.delete') }}</el-button>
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

    <!-- 添加或修改用户档案对话框 -->
    <el-dialog :title="title" v-model="open" width="500px" append-to-body>
      <el-form ref="archiveRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item :label="getString('views.address')" prop="address">
          <el-input 
            v-model="form.address" 
            :placeholder="getString('views.pleaseEnter') + getString('views.address')" 
            :disabled="isUpdate"
          />
        </el-form-item>
        <el-form-item :label="getString('views.birthday')" prop="birthday">
          <el-date-picker clearable
            v-model="form.birthday"
            type="date"
            value-format="YYYY-MM-DD"
            :placeholder="joinStrings('views.pleaseSelect')" :disabled="isUpdate">
          </el-date-picker>
        </el-form-item>
        <el-form-item :label="getString('views.gender')" prop="gender">
          <el-radio-group v-model="form.gender" :disabled="isUpdate">
            <el-radio
              v-for="dict in sys_user_sex"
              :key="dict.value"
              :label="parseInt(dict.value)"
            >{{dict.label}}</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item :label="getString('views.idCard')" prop="idCard">
          <el-input v-model="form.idCard" :placeholder="getString('views.pleaseEnterIdCard')" :disabled="isUpdate"/>
        </el-form-item>
        <el-form-item :label="getString('views.name')" prop="name">
          <el-input v-model="form.name" :placeholder="getString('views.pleaseEnterName')" :disabled="isUpdate"/>
        </el-form-item>
        <el-form-item :label="getString('views.phone')" prop="selfPhone">
          <el-input v-model="form.selfPhone" placeholder="请输入手机号" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">{{ getString('views.confirm') }}</el-button>
          <el-button @click="cancel">{{ getString('views.cancel') }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Archive">
import { addArchive, delArchive, getArchive, listArchive, updateArchive } from "@/api/health/archive";

import { getString, joinStrings } from '@/language'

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

// 修改表单验证规则中的提示信息
const data = reactive({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    idCard: null,
    name: null,
    selfPhone: null,
  },
  rules: {
    address: [
      { required: true, message: getString('views.required.address'), trigger: "blur" }
    ],
    birthday: [
      { required: true, message: getString('views.required.birthday'), trigger: "blur" }
    ],
    gender: [
      { required: true, message: getString('views.required.gender'), trigger: "change" }
    ],
    idCard: [
      { required: true, message: getString('views.required.idCard'), trigger: "blur" }
    ],
    name: [
      { required: true, message: getString('views.required.name'), trigger: "blur" }
    ],
    selfPhone: [
      { required: true, message: getString('views.required.phone'), trigger: "blur" }
    ],
  }
});

const { queryParams, form, rules } = toRefs(data);

// 跳转到档案详情页面
function navigateToProfile(row) {
  const id = row.id || ids.value;
  proxy.$router.push({ path: `/archive/detail/${id}`, state: row });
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
  title.value = getString('views.addArchive');
}

/** 修改按钮操作 */
function handleUpdate(row) {
  reset();
  isUpdate.value = true;
  const _id = row.id || ids.value
  getArchive(_id).then(response => {
    form.value = response.data;
    open.value = true;
    title.value = getString('views.editArchive');
  });
}

/** 提交按钮 */
function submitForm() {
  proxy.$refs["archiveRef"].validate(valid => {
    if (valid) {
      if (form.value.id != null) {
        updateArchive(form.value).then(response => {
          proxy.$modal.msgSuccess(getString('views.editSuccess'));
          open.value = false;
          getList();
        });
      } else {
        addArchive(form.value).then(response => {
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
  const _ids = row.id || ids.value;
  proxy.$modal.confirm(getString('views.deleteConfirm').replace('{0}', _ids)).then(function() {
    return delArchive(_ids);
  }).then(() => {
    getList();
    proxy.$modal.msgSuccess(getString('views.deleteSuccess'));
  }).catch(() => {});
}

/** 导出按钮操作 */
function handleExport() {
  proxy.download('health/archive/export', {
    ...queryParams.value
  }, `archive_${new Date().getTime()}.xlsx`)
}

getList();
</script>

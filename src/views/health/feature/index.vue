<template>
  <div class="app-container">
    <split-pane-layout @dept-change="handleDeptChange" ref="splitPaneRef">
      <template #right="{ selectedDept }">
        <el-col>
          <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="68px">
            <el-form-item label="姓名" prop="archiveName">
              <el-input v-model="queryParams.archiveName" placeholder="请输入姓名" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="状态" prop="status" v-if="false">
              <el-select v-model="queryParams.status" placeholder="请选择状态" clearable>
                <el-option label="正常" :value="0" />
                <el-option label="停用" :value="1" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
              <el-button icon="Refresh" @click="resetQuery">重置</el-button>
            </el-form-item>
          </el-form>

          <el-row :gutter="10" class="mb8">
            <el-col :span="1.5">
              <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete"
                v-hasPermi="['health:feature:remove']">删除</el-button>
            </el-col>
            <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
          </el-row>

          <el-table v-loading="loading" :data="featureList" border @selection-change="handleSelectionChange">
            <el-table-column type="selection" width="55" align="center" />
            <el-table-column label="人脸照片" align="center" prop="faceUrl" width="100">
              <template #default="scope">
                <el-image v-if="scope.row.faceUrl" :src="scope.row.faceUrl" :preview-src-list="[scope.row.faceUrl]"
                  style="width: 40px; height: 40px; border-radius: 4px;" fit="cover" preview-teleported />
                <span v-else>-</span>
              </template>
            </el-table-column>
            <el-table-column label="姓名" align="center" width="110">
              <template #default="scope">
                <span>{{ scope.row.archive?.name || '-' }}</span>
              </template>
            </el-table-column>
            <el-table-column label="性别" align="center" width="80">
              <template #default="scope">
                <dict-tag :options="sys_user_sex" :value="scope.row.archive?.gender" />
              </template>
            </el-table-column>
            <el-table-column label="生日" align="center" width="110">
              <template #default="scope">
                <span>{{ scope.row.archive?.birthday || '' }}</span>
              </template>
            </el-table-column>
            <el-table-column label="身份证号" align="center" width="180">
              <template #default="scope">
                <span>{{ scope.row.archive?.idCard || '' }}</span>
              </template>
            </el-table-column>
            <el-table-column label="手机号" align="center" width="130">
              <template #default="scope">
                <span>{{ scope.row.archive?.selfPhone || '' }}</span>
              </template>
            </el-table-column>
            <el-table-column label="地址" align="center" min-width="180" show-overflow-tooltip>
              <template #default="scope">
                {{ scope.row.archive?.address || '' }}
              </template>
            </el-table-column>
            <el-table-column label="状态" align="center" prop="status" width="80" v-if="false">
              <template #default="scope">
                <el-tag :type="scope.row.status === 0 ? 'success' : 'danger'">
                  {{ scope.row.status === 0 ? '正常' : '停用' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column :label="$t('device.dept')" align="center" prop="deptId" min-width="150">
              <template #default="scope">
                <span class="single-cell">{{ getDeptNameById(scope.row.deptId) }}</span>
              </template>
            </el-table-column>
            <el-table-column label="更新时间" align="center" prop="updateTime" width="160" />
            <el-table-column label="操作" align="center" class-name="small-padding fixed-width" width="100">
              <template #default="scope">
                <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)"
                  v-hasPermi="['health:feature:remove']">删除</el-button>
              </template>
            </el-table-column>
          </el-table>

          <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize" @pagination="getList" />
        </el-col>
      </template>
    </split-pane-layout>
  </div>
</template>

<script setup name="Feature">
import { listFeature, delFeature } from "@/api/health/feature";
import SplitPaneLayout from "@/components/SplitPaneLayout";

const { proxy } = getCurrentInstance();
const { sys_user_sex } = proxy.useDict('sys_user_sex');

const featureList = ref([]);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref([]);
const multiple = ref(true);
const total = ref(0);

const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 15,
    name: null,
    status: null,
    deptId: null,
  },
});

const splitPaneRef = ref(null)

const { queryParams } = toRefs(data);

/** 查询人脸特征列表 */
function getList() {
  loading.value = true;
  listFeature(queryParams.value).then(response => {
    featureList.value = response.rows;
    total.value = response.total;
    loading.value = false;
  });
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

/** 多选框选中数据 */
function handleSelectionChange(selection) {
  ids.value = selection.map(item => item.id);
  multiple.value = !selection.length;
}

/** 删除按钮操作 */
function handleDelete(row) {
  const _ids = row.id || ids.value;
  proxy.$modal.confirm('确认删除选中的人脸特征数据吗？').then(function () {
    return delFeature(_ids);
  }).then(() => {
    getList();
    proxy.$modal.msgSuccess("删除成功");
  }).catch(() => { });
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
.single-cell {
  display: inline-block;
  width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  vertical-align: middle;
}
</style>

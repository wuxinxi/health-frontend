<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="90px">
      <el-form-item label="授权用户" prop="userId">
        <el-select v-model="queryParams.userId" placeholder="请选择用户" clearable filterable style="width: 220px">
          <el-option v-for="user in userList" :key="user.userId" :label="formatUserOption(user)" :value="user.userId" />
        </el-select>
      </el-form-item>
      <el-form-item label="知识库" prop="knowledgeBaseId">
        <el-select v-model="queryParams.knowledgeBaseId" placeholder="请选择知识库" clearable filterable style="width: 220px">
          <el-option v-for="item in knowledgeBaseOptions" :key="item.id" :label="formatKnowledgeBaseOption(item)" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择状态" clearable style="width: 120px">
          <el-option label="正常" value="0" />
          <el-option label="停用" value="1" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['health:userKnowledge:add']">新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate" v-hasPermi="['health:userKnowledge:edit']">修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete" v-hasPermi="['health:userKnowledge:remove']">删除</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" />
    </el-row>

    <el-table v-loading="loading" :data="grantList" border @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="授权用户" min-width="160">
        <template #default="scope">
          <span>{{ parseUserName(scope.row.userId) }}</span>
          <!-- <el-text class="user-id-text" type="info" size="small">ID: {{ scope.row.userId }}</el-text> -->
        </template>
      </el-table-column>
      <el-table-column label="知识库" prop="knowledgeBaseName" min-width="180" />
      <el-table-column label="阿里云 pipeline_id" prop="pipelineId" min-width="220" show-overflow-tooltip />
      <el-table-column label="有效期" min-width="260">
        <template #default="scope">
          <el-tag v-if="scope.row.validForever === 1" type="success">永久有效</el-tag>
          <span v-else>{{ scope.row.validFrom || "-" }} 至 {{ scope.row.validTo || "-" }}</span>
        </template>
      </el-table-column>
      <el-table-column label="来源" prop="sourceType" width="110" />
      <el-table-column label="状态" prop="status" width="90" align="center">
        <template #default="scope">
          <el-tag :type="scope.row.status === '0' ? 'success' : 'danger'">
            {{ scope.row.status === '0' ? '正常' : '停用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="160">
        <template #default="scope">
          <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['health:userKnowledge:edit']">修改</el-button>
          <el-button link type="danger" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['health:userKnowledge:remove']">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />

    <el-dialog :title="title" v-model="open" width="640px" append-to-body>
      <el-form ref="grantRef" :model="form" :rules="rules" label-width="120px">
        <el-form-item label="授权用户" prop="userId">
          <el-select v-model="form.userId" filterable placeholder="请选择用户" style="width: 100%">
            <el-option v-for="user in userList" :key="user.userId" :label="formatUserOption(user)" :value="user.userId" />
          </el-select>
        </el-form-item>
        <el-form-item label="知识库" prop="knowledgeBaseId">
          <el-select v-model="form.knowledgeBaseId" filterable placeholder="请选择知识库" style="width: 100%">
            <el-option v-for="item in knowledgeBaseOptions" :key="item.id" :label="formatKnowledgeBaseOption(item)" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="永久有效">
          <el-switch v-model="form.validForever" :active-value="1" :inactive-value="0" />
        </el-form-item>
        <el-form-item label="有效期" v-if="form.validForever !== 1">
          <el-date-picker
            v-model="validRange"
            type="datetimerange"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            value-format="YYYY-MM-DD HH:mm:ss"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="来源">
          <el-select v-model="form.sourceType" style="width: 100%">
            <el-option label="手动授权" value="manual" />
            <el-option label="订单购买" value="order" />
            <el-option label="套餐赠送" value="package" />
          </el-select>
        </el-form-item>
        <el-form-item label="订单ID">
          <el-input-number v-model="form.orderId" :min="1" controls-position="right" style="width: 100%" />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio label="0">正常</el-radio>
            <el-radio label="1">停用</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" :rows="2" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="cancel">取消</el-button>
        <el-button type="primary" @click="submitForm">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="AiUserKnowledgeBase">
import { listKnowledgeBaseOptions } from "@/api/health/ai/knowledgeBase";
import { listUserKnowledgeBase, getUserKnowledgeBase, delUserKnowledgeBase, addUserKnowledgeBase, updateUserKnowledgeBase } from "@/api/health/ai/userKnowledgeBase";
import { listUser } from "@/api/system/user";

const { proxy } = getCurrentInstance();

const grantList = ref([]);
const knowledgeBaseOptions = ref([]);
const userList = ref([]);
const open = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const title = ref("");
const validRange = ref([]);

const data = reactive({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    userId: null,
    knowledgeBaseId: null,
    status: null
  },
  rules: {
    userId: [{ required: true, message: "授权用户不能为空", trigger: "change" }],
    knowledgeBaseId: [{ required: true, message: "知识库不能为空", trigger: "change" }]
  }
});

const { queryParams, form, rules } = toRefs(data);

function getList() {
  loading.value = true;
  listUserKnowledgeBase(queryParams.value).then(response => {
    grantList.value = response.rows;
    total.value = response.total;
    loading.value = false;
  });
}

function getKnowledgeBaseOptions() {
  listKnowledgeBaseOptions().then(response => {
    knowledgeBaseOptions.value = response.data || [];
  });
}

function getUserList() {
  listUser({ pageNum: 1, pageSize: 1000 }).then(response => {
    userList.value = (response.rows || []).filter(user => {
      return user.userName !== "admin" && String(user.userId) !== "1";
    });
  });
}

function formatUserOption(user) {
  if (!user) return "";
  const name = user.nickName || user.userName || user.userId;
  return `${user.userName || name} (${name})`;
}

function parseUserName(userId) {
  if (!userId) return "-";
  const user = userList.value.find(item => String(item.userId) === String(userId));
  return user ? (user.nickName || user.userName) : userId;
}

function formatKnowledgeBaseOption(item) {
  return item?.name ? `${item.name} (${item.pipelineId || item.id})` : "";
}

function cancel() {
  open.value = false;
  reset();
}

function reset() {
  form.value = {
    id: null,
    userId: null,
    knowledgeBaseId: null,
    validForever: 0,
    validFrom: null,
    validTo: null,
    status: "0",
    sourceType: "manual",
    orderId: null,
    remark: null
  };
  validRange.value = [];
  proxy.resetForm("grantRef");
}

function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

function resetQuery() {
  proxy.resetForm("queryRef");
  handleQuery();
}

function handleSelectionChange(selection) {
  ids.value = selection.map(item => item.id);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
}

function handleAdd() {
  reset();
  open.value = true;
  title.value = "新增知识库授权";
}

function handleUpdate(row) {
  reset();
  const id = row.id || ids.value;
  getUserKnowledgeBase(id).then(response => {
    form.value = response.data;
    validRange.value = response.data?.validFrom && response.data?.validTo ? [response.data.validFrom, response.data.validTo] : [];
    open.value = true;
    title.value = "修改知识库授权";
  });
}

function submitForm() {
  proxy.$refs["grantRef"].validate(valid => {
    if (!valid) return;
    const payload = { ...form.value };
    if (payload.validForever === 1) {
      payload.validFrom = null;
      payload.validTo = null;
    } else {
      payload.validFrom = validRange.value?.[0] || null;
      payload.validTo = validRange.value?.[1] || null;
      if (!payload.validTo) {
        proxy.$modal.msgError("非永久授权必须设置有效期");
        return;
      }
    }
    const request = payload.id != null ? updateUserKnowledgeBase(payload) : addUserKnowledgeBase(payload);
    request.then(() => {
      proxy.$modal.msgSuccess(payload.id != null ? "修改成功" : "新增成功");
      open.value = false;
      getList();
    });
  });
}

function handleDelete(row) {
  const targetIds = row.id || ids.value;
  proxy.$modal.confirm(`是否确认删除授权编号为 "${targetIds}" 的数据项？`).then(() => {
    return delUserKnowledgeBase(targetIds);
  }).then(() => {
    getList();
    proxy.$modal.msgSuccess("删除成功");
  }).catch(() => {});
}

getKnowledgeBaseOptions();
getUserList();
getList();
</script>

<style scoped>
.user-id-text {
  margin-left: 8px;
}
</style>

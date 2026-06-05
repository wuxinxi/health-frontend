<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="90px">
      <el-form-item label="知识库名称" prop="name">
        <el-input v-model="queryParams.name" placeholder="请输入知识库名称" clearable @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="知识库ID" prop="pipelineId">
        <el-input v-model="queryParams.pipelineId" placeholder="请输入阿里云 pipeline_id" clearable @keyup.enter="handleQuery" />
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
        <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['health:knowledge:add']">新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate" v-hasPermi="['health:knowledge:edit']">修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete" v-hasPermi="['health:knowledge:remove']">删除</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" />
    </el-row>

    <el-table v-loading="loading" :data="knowledgeList" border @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="知识库名称" prop="name" min-width="160" />
      <el-table-column label="阿里云 pipeline_id" prop="pipelineId" min-width="220" show-overflow-tooltip />
      <el-table-column label="适用场景" prop="sceneScope" min-width="220">
        <template #default="scope">
          <el-space wrap :size="6">
            <el-tag
              v-for="scene in normalizeSceneScope(scope.row.sceneScope)"
              :key="scene"
              size="small"
              effect="plain"
              :type="scene === 'all' ? 'primary' : 'info'"
            >
              {{ getSceneLabel(scene) }}
            </el-tag>
          </el-space>
        </template>
      </el-table-column>
      <el-table-column label="说明" prop="description" min-width="220" show-overflow-tooltip />
      <el-table-column label="排序" prop="sort" width="80" align="center" />
      <el-table-column label="状态" prop="status" width="90" align="center">
        <template #default="scope">
          <el-tag :type="scope.row.status === '0' ? 'success' : 'danger'">
            {{ scope.row.status === '0' ? '正常' : '停用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="160">
        <template #default="scope">
          <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['health:knowledge:edit']">修改</el-button>
          <el-button link type="danger" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['health:knowledge:remove']">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />

    <el-dialog :title="title" v-model="open" width="640px" append-to-body>
      <el-form ref="knowledgeRef" :model="form" :rules="rules" label-width="130px">
        <el-form-item label="知识库名称" prop="name">
          <el-input v-model.trim="form.name" placeholder="请输入知识库名称" />
        </el-form-item>
        <el-form-item label="阿里云ID" prop="pipelineId">
          <el-input v-model.trim="form.pipelineId" placeholder="请输入阿里云百炼 pipeline_id" />
        </el-form-item>
        <el-form-item label="适用场景" prop="sceneScope">
          <el-select
            v-model="sceneScopeDraft"
            multiple
            placeholder="请选择适用场景"
            style="width: 100%"
            @change="handleSceneScopeChange"
          >
            <el-option
              v-for="scene in sceneOptions"
              :key="scene.value"
              :label="scene.label"
              :value="scene.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item v-if="form.id == null" label="授权用户">
          <el-select
            v-model="form.userIds"
            multiple
            filterable
            placeholder="请选择授权用户（可多选，可跳过）"
            style="width: 100%"
          >
            <el-option
              v-for="user in userList"
              :key="user.userId"
              :label="`${user.userName} (${user.nickName || user.userName})`"
              :value="user.userId"
            />
          </el-select>
        </el-form-item>
        <template v-if="form.id == null && form.userIds && form.userIds.length">
          <el-form-item label="永久有效">
            <el-switch v-model="form.grantValidForever" :active-value="1" :inactive-value="0" />
          </el-form-item>
          <el-form-item v-if="form.grantValidForever !== 1" label="有效期">
            <el-date-picker
              v-model="grantValidRange"
              type="datetimerange"
              start-placeholder="开始时间"
              end-placeholder="结束时间"
              value-format="YYYY-MM-DD HH:mm:ss"
              style="width: 100%"
            />
          </el-form-item>
          <el-form-item label="授权来源">
            <el-select v-model="form.grantSourceType" style="width: 100%">
              <el-option label="手动授权" value="manual" />
              <el-option label="订单购买" value="order" />
              <el-option label="套餐赠送" value="package" />
            </el-select>
          </el-form-item>
          <el-form-item label="授权状态">
            <el-radio-group v-model="form.grantStatus">
              <el-radio label="0">正常</el-radio>
              <el-radio label="1">停用</el-radio>
            </el-radio-group>
          </el-form-item>
        </template>
        <el-form-item label="说明">
          <el-input v-model="form.description" type="textarea" :rows="3" placeholder="请输入知识库说明" />
        </el-form-item>
        <el-form-item label="检索提示词" prop="promptHint">
          <el-input
            v-model="form.promptHint"
            type="textarea"
            :rows="4"
            maxlength="500"
            show-word-limit
            placeholder="请输入知识库检索提示词，语言由管理员按知识库内容自行决定，如：包含药食同源食材、适用体质、禁忌和调理建议。"
          />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="form.sort" :min="0" controls-position="right" />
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

<script setup name="Knowledge">
import { listKnowledgeBase, getKnowledgeBase, delKnowledgeBase, addKnowledgeBase, updateKnowledgeBase } from "@/api/health/ai/knowledgeBase";
import { listUser } from "@/api/system/user";

const { proxy } = getCurrentInstance();

const knowledgeList = ref([]);
const userList = ref([]);
const open = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const title = ref("");
const sceneScopeDraft = ref(["all"]);
const grantValidRange = ref([]);

const sceneOptions = [
  { label: "全部", value: "all" },
  { label: "健康聊天", value: "chat" },
  { label: "AI建议", value: "ai_suggestion" },
  { label: "舌诊面诊", value: "tongue_diagnosis" },
  { label: "风险评估", value: "risk_assessment" }
];

const data = reactive({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    name: null,
    pipelineId: null,
    status: null
  },
  rules: {
    name: [{ required: true, message: "知识库名称不能为空", trigger: "blur" }],
    pipelineId: [{ required: true, message: "阿里云 pipeline_id 不能为空", trigger: "blur" }],
    promptHint: [{ required: true, message: "知识库检索提示词不能为空", trigger: "blur" }]
  }
});

const { queryParams, form, rules } = toRefs(data);

function getList() {
  loading.value = true;
  listKnowledgeBase(queryParams.value).then(response => {
    knowledgeList.value = response.rows;
    total.value = response.total;
    loading.value = false;
  });
}

function cancel() {
  open.value = false;
  reset();
}

function reset() {
  form.value = {
    id: null,
    name: "",
    pipelineId: "",
    description: "",
    promptHint: "",
    sceneScope: "all",
    sort: 0,
    status: "0",
    remark: null,
    userIds: [],
    grantValidForever: 1,
    grantSourceType: "manual",
    grantStatus: "0"
  };
  sceneScopeDraft.value = ["all"];
  grantValidRange.value = [];
  proxy.resetForm("knowledgeRef");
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
  title.value = "新增知识库";
}

function handleUpdate(row) {
  reset();
  const id = row.id || ids.value;
  getKnowledgeBase(id).then(response => {
    form.value = response.data;
    sceneScopeDraft.value = normalizeSceneScope(response.data?.sceneScope);
    open.value = true;
    title.value = "修改知识库";
  });
}

function submitForm() {
  proxy.$refs["knowledgeRef"].validate(valid => {
    if (!valid) return;
    const payload = {
      ...form.value,
      promptHint: String(form.value.promptHint || "").trim(),
      sceneScope: normalizeSceneScope(sceneScopeDraft.value).join(",")
    };
    // 处理授权有效期
    if (payload.userIds && payload.userIds.length) {
      if (payload.grantValidForever !== 1) {
        if (!grantValidRange.value || !grantValidRange.value[1]) {
          proxy.$modal.msgError("非永久授权必须设置有效期");
          return;
        }
        payload.grantValidFrom = grantValidRange.value[0];
        payload.grantValidTo = grantValidRange.value[1];
      } else {
        payload.grantValidFrom = null;
        payload.grantValidTo = null;
      }
    } else {
      // 未选用户时清掉授权字段，避免传无用数据
      payload.userIds = [];
      payload.grantValidForever = undefined;
      payload.grantValidFrom = undefined;
      payload.grantValidTo = undefined;
      payload.grantSourceType = undefined;
      payload.grantStatus = undefined;
    }
    const request = payload.id != null ? updateKnowledgeBase(payload) : addKnowledgeBase(payload);
    request.then(() => {
      proxy.$modal.msgSuccess(payload.id != null ? "修改成功" : "新增成功");
      open.value = false;
      getList();
    });
  });
}

function handleDelete(row) {
  const targetIds = row.id || ids.value;
  proxy.$modal.confirm(`是否确认删除知识库编号为 "${targetIds}" 的数据项？`).then(() => {
    return delKnowledgeBase(targetIds);
  }).then(() => {
    getList();
    proxy.$modal.msgSuccess("删除成功");
  }).catch(() => {});
}

function parseSceneScope(value) {
  if (!value) return ["all"];
  return String(value).split(/[,，;；\s]+/).filter(Boolean);
}

function getSceneLabel(value) {
  return sceneOptions.find(item => item.value === value)?.label || value;
}

function handleSceneScopeChange(value) {
  sceneScopeDraft.value = normalizeSceneScope(value);
}

function normalizeSceneScope(value) {
  const scopes = Array.isArray(value) ? value.filter(Boolean) : parseSceneScope(value);
  if (!scopes.length) {
    return ["all"];
  }
  const last = scopes[scopes.length - 1];
  if (last === "all") {
    return ["all"];
  }
  const withoutAll = scopes.filter(scope => scope !== "all");
  return withoutAll.length ? Array.from(new Set(withoutAll)) : ["all"];
}

function getUserList() {
  listUser({ pageNum: 1, pageSize: 1000 }).then(response => {
    userList.value = (response.rows || []).filter(user => {
      return user.userName !== "admin" && String(user.userId) !== "1";
    });
  });
}

getUserList();
getList();
</script>

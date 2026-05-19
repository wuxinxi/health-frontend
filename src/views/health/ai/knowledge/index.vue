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
      <el-table-column label="适用场景" prop="sceneScope" width="180" />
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
          <el-select v-model="sceneScopeDraft" multiple placeholder="请选择适用场景" style="width: 100%">
            <el-option label="全部" value="all" />
            <el-option label="健康聊天" value="chat" />
            <el-option label="舌诊面诊" value="tongue_diagnosis" />
            <el-option label="风险评估" value="risk_assessment" />
          </el-select>
        </el-form-item>
        <el-form-item label="说明">
          <el-input v-model="form.description" type="textarea" :rows="3" placeholder="请输入知识库说明" />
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

<script setup name="AiKnowledgeBase">
import { listKnowledgeBase, getKnowledgeBase, delKnowledgeBase, addKnowledgeBase, updateKnowledgeBase } from "@/api/health/ai/knowledgeBase";

const { proxy } = getCurrentInstance();

const knowledgeList = ref([]);
const open = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const title = ref("");
const sceneScopeDraft = ref(["all"]);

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
    pipelineId: [{ required: true, message: "阿里云 pipeline_id 不能为空", trigger: "blur" }]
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
    sceneScope: "all",
    sort: 0,
    status: "0",
    remark: null
  };
  sceneScopeDraft.value = ["all"];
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
    sceneScopeDraft.value = parseSceneScope(response.data?.sceneScope);
    open.value = true;
    title.value = "修改知识库";
  });
}

function submitForm() {
  proxy.$refs["knowledgeRef"].validate(valid => {
    if (!valid) return;
    const payload = { ...form.value, sceneScope: sceneScopeDraft.value.join(",") };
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

getList();
</script>

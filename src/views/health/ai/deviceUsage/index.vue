<template>
  <div v-if="isTest">
    
  </div>
  <div class="app-container" v-else>
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="90px">
      <el-form-item label="设备编号" prop="deviceId">
        <el-input
          v-model="queryParams.deviceId"
          placeholder="请输入设备编号"
          clearable
          style="width: 220px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="场景" prop="scene">
        <el-select v-model="queryParams.scene" placeholder="请选择场景" clearable style="width: 180px">
          <el-option v-for="item in sceneOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="统计日期">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD"
          style="width: 260px"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['health:aiDeviceUsage:export']">导出</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" />
    </el-row>

    <el-table v-loading="loading" :data="usageList" border show-summary :summary-method="getSummaries">
      <el-table-column label="统计日期" prop="usageDate" width="120" align="center" />
      <el-table-column label="设备编号" prop="deviceId" min-width="180" show-overflow-tooltip>
        <template #default="scope">
          <el-tag v-if="scope.row.deviceId === 'WEB'" type="info">Web/云端</el-tag>
          <span v-else>{{ scope.row.deviceId }}</span>
        </template>
      </el-table-column>
      <el-table-column label="用户" prop="userName" min-width="140" show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.userName || '-' }}</span>
          <el-text v-if="scope.row.userId" class="ml6" type="info" size="small">ID: {{ scope.row.userId }}</el-text>
        </template>
      </el-table-column>
      <el-table-column label="部门" prop="deptName" min-width="140" show-overflow-tooltip />
      <el-table-column label="场景" prop="scene" width="130" align="center">
        <template #default="scope">
          <el-tag>{{ formatScene(scope.row.scene) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="请求次数" prop="requestCount" width="110" align="right" />
      <el-table-column label="输入Token" prop="inputTokens" width="120" align="right" />
      <el-table-column label="输出Token" prop="outputTokens" width="120" align="right" />
      <el-table-column label="总Token" prop="totalTokens" width="120" align="right" />
      <el-table-column label="最后请求时间" prop="lastRequestTime" width="170" align="center" />
      <el-table-column label="操作" align="center" width="90" fixed="right">
        <template #default="scope">
          <el-button link type="primary" icon="View" @click="handleDetail(scope.row)" v-hasPermi="['health:aiDeviceUsage:query']">详情</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />

    <el-drawer v-model="detailOpen" title="AI设备用量详情" size="520px" append-to-body>
      <el-descriptions :column="1" border>
        <el-descriptions-item label="统计日期">{{ detail.usageDate || '-' }}</el-descriptions-item>
        <el-descriptions-item label="设备编号">{{ detail.deviceId === 'WEB' ? 'Web/云端' : detail.deviceId || '-' }}</el-descriptions-item>
        <el-descriptions-item label="用户">{{ detail.userName || '-' }} <span v-if="detail.userId">（ID: {{ detail.userId }}）</span></el-descriptions-item>
        <el-descriptions-item label="部门">{{ detail.deptName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="设备型号">{{ detail.deviceModelName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="AI配置ID">{{ detail.aiConfigId || '-' }}</el-descriptions-item>
        <el-descriptions-item label="场景">{{ formatScene(detail.scene) }}</el-descriptions-item>
        <el-descriptions-item label="请求次数">{{ detail.requestCount || 0 }}</el-descriptions-item>
        <el-descriptions-item label="输入Token">{{ detail.inputTokens || 0 }}</el-descriptions-item>
        <el-descriptions-item label="输出Token">{{ detail.outputTokens || 0 }}</el-descriptions-item>
        <el-descriptions-item label="总Token">{{ detail.totalTokens || 0 }}</el-descriptions-item>
        <el-descriptions-item label="最后请求时间">{{ detail.lastRequestTime || '-' }}</el-descriptions-item>
      </el-descriptions>
    </el-drawer>
  </div>
</template>

<script setup name="AiDeviceUsage">
import { getAiDeviceUsage, listAiDeviceUsage } from "@/api/health/ai/deviceUsage";
const isTest = ref(true)
const { proxy } = getCurrentInstance();

const loading = ref(false);
const showSearch = ref(true);
const total = ref(0);
const usageList = ref([]);
const dateRange = ref([]);
const detailOpen = ref(false);
const detail = ref({});

const sceneOptions = [
  { label: "健康聊天", value: "chat" },
  { label: "AI建议", value: "ai_suggestion" },
  { label: "舌诊面诊", value: "tongue_diagnosis" },
  { label: "风险评估", value: "risk_assessment" }
];

const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    userId: null,
    deviceId: null,
    scene: null,
    beginUsageDate: null,
    endUsageDate: null
  }
});

const { queryParams } = toRefs(data);

function getList() {
  loading.value = true;
  const params = buildQueryParams();
  listAiDeviceUsage(params).then(response => {
    usageList.value = response.rows || [];
    total.value = response.total || 0;
    loading.value = false;
  }).catch(() => {
    loading.value = false;
  });
}

function buildQueryParams() {
  const params = { ...queryParams.value };
  if (dateRange.value && dateRange.value.length === 2) {
    params.beginUsageDate = dateRange.value[0];
    params.endUsageDate = dateRange.value[1];
  } else {
    params.beginUsageDate = null;
    params.endUsageDate = null;
  }
  return params;
}

function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

function resetQuery() {
  dateRange.value = [];
  proxy.resetForm("queryRef");
  handleQuery();
}

function handleDetail(row) {
  getAiDeviceUsage(row.id).then(response => {
    detail.value = response.data || {};
    detailOpen.value = true;
  });
}

function handleExport() {
  proxy.download("health/aiDeviceUsage/export", buildQueryParams(), `ai_device_usage_${new Date().getTime()}.xlsx`);
}

function formatScene(scene) {
  const item = sceneOptions.find(option => option.value === scene);
  return item ? item.label : (scene || "-");
}

function getSummaries({ columns, data }) {
  const sums = [];
  const sumProps = ["requestCount", "inputTokens", "outputTokens", "totalTokens"];
  columns.forEach((column, index) => {
    if (index === 0) {
      sums[index] = "当前页合计";
      return;
    }
    if (!sumProps.includes(column.property)) {
      sums[index] = "";
      return;
    }
    sums[index] = data.reduce((total, item) => total + Number(item[column.property] || 0), 0);
  });
  return sums;
}

getList();
</script>

<style scoped>
.ml6 {
  margin-left: 6px;
}
</style>

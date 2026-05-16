<template>
  <div class="app-container">
    <!-- 搜索栏 -->
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" :label-width="queryLabelWidth"
      class="ai-config-query">
      <el-form-item :label="tConfig('configName')" prop="configName">
        <el-input v-model="queryParams.configName" :placeholder="tConfig('enterName')" clearable
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item :label="tConfig('modelId')" prop="modelId">
        <el-input v-model="queryParams.modelId" :placeholder="tConfig('enterModelId')" clearable
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item :label="tConfig('status')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="tConfig('configStatus')" clearable style="width: 150px">
          <el-option :label="tConfig('normal')" value="0" />
          <el-option :label="tConfig('disabled')" value="1" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">{{ tConfig('search') }}</el-button>
        <el-button icon="Refresh" @click="resetQuery">{{ tConfig('reset') }}</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['ai:config:add']">{{
          tConfig('addConfig') }}</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate"
          v-hasPermi="['ai:config:edit']">{{ tConfig('edit') }}</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete"
          v-hasPermi="['ai:config:remove']">{{ tConfig('delete') }}</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <!-- 数据表格 -->
    <el-table v-loading="loading" :data="configList" @selection-change="handleSelectionChange" border
      :row-class-name="tableRowClassName">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column :label="tConfig('ownerAccount')" align="center" min-width="120">
        <template #default="scope">
          <div class="user-info-cell">
            <el-icon>
              <User />
            </el-icon>
            <span>{{ parseUserName(scope.row.userId) }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column :label="tConfig('configName')" align="center" prop="configName" min-width="120"
        show-overflow-tooltip />
      <el-table-column :label="tConfig('model')" align="center" prop="modelId" min-width="100">
        <template #default="scope">
          <el-tag size="small" effect="plain">{{ scope.row.modelId }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="tConfig('coreCapabilities')" align="center" min-width="260">
        <template #default="scope">
          <div class="capability-tags">
            <el-tag v-if="scope.row.streamEnabled" type="success" size="small" effect="light">{{ tConfig('streamOutput')
              }}</el-tag>
            <el-tag v-if="scope.row.multiTurnEnabled" type="primary" size="small" effect="light">{{ tConfig('multiTurn')
              }}</el-tag>
            <el-tag v-if="scope.row.enableThinking" type="warning" size="small" effect="light">{{
              tConfig('showThinking') }}</el-tag>
            <el-tag v-if="scope.row.incrementalOutput" type="info" size="small" effect="light">{{
              tConfig('incrementalOutput') }}</el-tag>
            <el-tag v-if="scope.row.hasThoughts" type="warning" size="small" effect="plain">{{ tConfig('thoughtParam')
              }}</el-tag>
            <el-text v-if="!hasCapabilities(scope.row)" type="info" size="small">{{ tConfig('noCapabilities')
              }}</el-text>
          </div>
        </template>
      </el-table-column>
      <el-table-column :label="tConfig('quotaStatus')" align="center" min-width="160">
        <template #default="scope">
          <div class="quota-display">
            <div class="quota-line">
              <span class="quota-type">{{ getLimitTypeText(scope.row.limitType) }}</span>
              <el-text size="small" type="primary">
                {{ formatToken(scope.row.usedTokens) }} / {{ scope.row.maxTokens == -1 ? tConfig('unlimited') :
                  formatToken(scope.row.maxTokens) }}
              </el-text>
            </div>
            <el-progress v-if="scope.row.maxTokens != -1" :percentage="getQuotaPercent(scope.row)"
              :status="getQuotaStatus(scope.row)" :stroke-width="6" :show-text="false" />
          </div>
        </template>
      </el-table-column>

      <el-table-column :label="tConfig('status')" align="center" prop="status" width="90">
        <template #default="scope">
          <el-tag :type="scope.row.status === '0' ? 'success' : 'danger'" size="small">{{ scope.row.status === '0' ?
            tConfig('normal') : tConfig('disabled') }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="tConfig('operation')" align="center" width="150" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['ai:config:edit']">{{
            tConfig('edit') }}</el-button>
          <el-button v-if="isAdminConfig(scope.row.userId)" link type="info" disabled icon="Lock">{{
            tConfig('systemLocked') || '不可删' }}</el-button>
          <el-button v-else link type="danger" icon="Delete" @click="handleDelete(scope.row)"
            v-hasPermi="['ai:config:remove']">{{ tConfig('delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize"
      @pagination="getList" />

    <!-- 弹窗优化：高度限制在 80% -->
    <el-dialog :title="tConfig(titleKey)" v-model="open" width="780px" top="8vh" append-to-body class="ai-config-dialog"
      :close-on-click-modal="false" destroy-on-close>
      <el-form ref="configRef" :model="form" :rules="rules" :label-width="formLabelWidth" class="ai-config-form">

        <!-- 基础信息卡片 -->
        <div class="form-section">
          <div class="section-title">
            <el-icon>
              <InfoFilled />
            </el-icon>
            <span>{{ tConfig('baseInfo') }}</span>
          </div>
          <el-row :gutter="24">
            <el-col :xs="24" :sm="12">
              <el-form-item :label="tConfig('configName')" prop="configName">
                <el-input v-model="form.configName" :placeholder="tConfig('configNamePlaceholder')">
                  <template #prefix><el-icon>
                      <Postcard />
                    </el-icon></template>
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :xs="24" :sm="12">
              <el-form-item :label="tConfig('ownerAccount')" prop="userId">
                <el-select v-model="form.userId" filterable :placeholder="tConfig('ownerAccountPlaceholder')"
                  style="width: 100%" :disabled="isAdminConfig(form.userId)">
                  <template #prefix><el-icon>
                      <User />
                    </el-icon></template>
                  <el-option v-if="isAdminConfig(form.userId)" label="管理员" :value="form.userId" />
                  <el-option v-for="user in userList" :key="user.userId" :label="`${user.userName} (${user.nickName})`"
                    :value="user.userId" />
                </el-select>
              </el-form-item>
            </el-col>

            <el-col :xs="24" :sm="12">
              <el-form-item :label="tConfig('status')">
                <el-radio-group v-model="form.status">
                  <el-radio label="0">{{ tConfig('normal') }}</el-radio>
                  <el-radio label="1">{{ tConfig('disabled') }}</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <!-- AI 模型与能力卡片 -->
        <div class="form-section">
          <div class="section-title">
            <el-icon>
              <Cpu />
            </el-icon>
            <span>{{ tConfig('modelAndCapabilities') }}</span>
          </div>
          <el-row :gutter="24">
            <el-col :span="24">
              <el-form-item :label="tConfig('modelId')" prop="modelId">
                <el-select v-model="form.modelId" filterable :loading="modelOptionsLoading"
                  :placeholder="tConfig('selectOrEnterModelId')" style="width: 100%">
                  <template #prefix><el-icon>
                      <Box />
                    </el-icon></template>
                  <el-option v-for="model in modelOptions" :key="model.id || model.modelCode"
                    :label="model.modelName || model.modelCode" :value="model.modelCode">
                    <div class="model-option">
                      <span class="model-option__name">{{ model.modelName || model.modelCode }}</span>
                      <span class="model-option__code">{{ model.modelCode }}</span>
                      <span v-if="model.provider" class="model-option__provider">{{ model.provider }}</span>
                    </div>
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>

            <el-col :xs="24" :sm="12" :md="8">
              <el-form-item :label="tConfig('streamOutput')">
                <el-switch v-model="form.streamEnabled" :active-value="1" :inactive-value="0" />
              </el-form-item>
            </el-col>
            <el-col :xs="24" :sm="12" :md="8">
              <el-form-item :label="tConfig('multiTurnSession')">
                <el-switch v-model="form.multiTurnEnabled" :active-value="1" :inactive-value="0" />
              </el-form-item>
            </el-col>
            <el-col :xs="24" :sm="12" :md="8">
              <el-form-item :label="tConfig('thinkingProcess')">
                <el-switch v-model="form.enableThinking" :active-value="1" :inactive-value="0" />
              </el-form-item>
            </el-col>
            <el-col :xs="24" :sm="12" :md="8">
              <el-form-item :label="tConfig('incrementalOutput')">
                <el-switch v-model="form.incrementalOutput" :active-value="1" :inactive-value="0" />
              </el-form-item>
            </el-col>
            <el-col :xs="24" :sm="12" :md="8">
              <el-form-item :label="tConfig('thoughtParam')">
                <el-switch v-model="form.hasThoughts" :active-value="1" :inactive-value="0" />
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <!-- 业务标识卡片 -->
        <div class="form-section">
          <div class="section-title">
            <el-icon>
              <HomeFilled />
            </el-icon>
            <span>{{ tConfig('businessIdentity') }}</span>
          </div>
          <el-row :gutter="24">
            <el-col :xs="24" :sm="12">
              <el-form-item :label="tConfig('assistantName')" prop="assistantName">
                <el-input v-model="form.assistantName" :placeholder="tConfig('assistantNamePlaceholder')">
                  <template #prefix><el-icon>
                      <ChatLineRound />
                    </el-icon></template>
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :xs="24" :sm="12">
              <el-form-item :label="tConfig('factoryName')" prop="factoryName">
                <el-input v-model="form.factoryName" :placeholder="tConfig('factoryNamePlaceholder')">
                  <template #prefix><el-icon>
                      <OfficeBuilding />
                    </el-icon></template>
                </el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <!-- 额度管控卡片 -->
        <div class="form-section">
          <div class="section-title">
            <el-icon>
              <Coin />
            </el-icon>
            <span>{{ tConfig('quotaControl') }}</span>
          </div>
          <el-row :gutter="24">
            <el-col :xs="24" :sm="12">
              <el-form-item :label="tConfig('limitType')" prop="limitType">
                <el-select v-model="form.limitType" :placeholder="tConfig('selectType')" style="width: 100%">
                  <template #prefix><el-icon>
                      <Timer />
                    </el-icon></template>
                  <el-option :label="tConfig('totalQuota')" :value="1" />
                  <el-option :label="tConfig('dailyQuota')" :value="2" />
                  <el-option :label="tConfig('monthlyQuota')" :value="3" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :xs="24" :sm="12">
              <el-form-item :label="tConfig('maxToken')" prop="maxTokens">
                <el-input-number v-model="form.maxTokens" :min="-1" style="width: 100%"
                  :placeholder="tConfig('unlimitedPlaceholder')" />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item :label="tConfig('quotaRuntime')">
                <div class="quota-runtime">
                  <div class="quota-runtime-item">
                    <span class="quota-runtime-label">{{ tConfig('usedTokens') }}</span>
                    <strong>{{ formatToken(form.usedTokens) }}</strong>
                  </div>
                  <div class="quota-runtime-item">
                    <span class="quota-runtime-label">{{ tConfig('lastResetTime') }}</span>
                    <strong>{{ formatDateTime(form.lastResetTime) }}</strong>
                  </div>
                  <div class="quota-runtime-item">
                    <span class="quota-runtime-label">{{ tConfig('nextResetTime') }}</span>
                    <strong>{{ getNextResetText(form.limitType) }}</strong>
                  </div>
                </div>
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <!-- 备注内容卡片 -->
        <div class="form-section">
          <div class="section-title">
            <el-icon>
              <Document />
            </el-icon>
            <span>{{ tConfig('remarkSection') }}</span>
          </div>
          <el-form-item :label="tConfig('remarkContent')" prop="remark">
            <el-input v-model="form.remark" type="textarea" :rows="3" :placeholder="tConfig('remarkPlaceholder')"
              maxlength="500" show-word-limit />
          </el-form-item>
        </div>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancel" class="cancel-btn" size="large">
            <el-icon>
              <Close />
            </el-icon> {{ tConfig('cancel') }}
          </el-button>
          <el-button type="primary" @click="submitForm" class="submit-btn" size="large">
            <el-icon>
              <Check />
            </el-icon> {{ tConfig('saveConfig') }}
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Config">
import { listConfig, getConfig, delConfig, addConfig, updateConfig } from "@/api/health/ai/config";
import { listModel } from "@/api/health/ai/model";
import { listUser } from "@/api/system/user";
import useUserStore from '@/store/modules/user';
import { useI18n } from "vue-i18n";
import {
  InfoFilled, Postcard, User, Cpu, Box, HomeFilled, OfficeBuilding, 
  ChatLineRound, Coin, Timer, Document, Close, Check
} from '@element-plus/icons-vue';

const { proxy } = getCurrentInstance();
const { locale } = useI18n();
const route = useRoute();
const router = useRouter();
const userStore = useUserStore();

function isAdminConfig(userId) {
  if (!userId) return false;
  if (String(userId) === '1') return true;
  return String(userId) === String(userStore.id) && userStore.roles.includes('admin');
}

const configMessages = {
  zh_CN: {
    configName: "配置名称",
    enterName: "请输入名称",
    modelId: "模型ID",
    enterModelId: "请输入模型ID",
    status: "状态",
    configStatus: "配置状态",
    normal: "正常",
    disabled: "停用",
    search: "搜索",
    reset: "重置",
    addConfig: "新增配置",
    edit: "修改",
    delete: "删除",
    model: "模型",
    coreCapabilities: "核心能力",
    streamOutput: "流式输出",
    multiTurn: "多轮对话",
    showThinking: "展示思维链",
    incrementalOutput: "增量输出",
    thoughtParam: "思维链参数",
    noCapabilities: "无特殊能力",
    quotaStatus: "额度情况",
    unlimited: "不限",
    default: "默认",
    regular: "普通",
    operation: "操作",
    addTitle: "添加 AI 智能配置",
    editTitle: "修改 AI 智能配置",
    baseInfo: "基础信息",
    configNamePlaceholder: "如：默认策略 / 子账号专用",
    ownerAccount: "归属账号",
    ownerAccountPlaceholder: "必选以统计 Token 用量",
    defaultConfig: "默认配置",
    globalDefault: "全局默认",
    accountOnly: "账号专用",
    defaultTip: "由归属账号自动判断",
    modelAndCapabilities: "AI 模型与能力设置",
    selectOrEnterModelId: "请选择或输入模型ID",
    qwenPlusLabel: "qwen-plus (阿里云)",
    qwenMaxLabel: "qwen-max (阿里云)",
    qwenLongLabel: "qwen-long (阿里云)",
    multiTurnSession: "多轮会话",
    thinkingProcess: "思考过程",
    businessIdentity: "业务标识",
    assistantName: "助手名称",
    assistantNamePlaceholder: "如：小乐助",
    factoryName: "厂商名称",
    factoryNamePlaceholder: "如：物土智能",
    quotaControl: "额度管控设置",
    limitType: "限制类型",
    selectType: "请选择类型",
    totalQuota: "总额度",
    dailyQuota: "日限额",
    monthlyQuota: "月限额",
    maxToken: "最大 Token",
    unlimitedPlaceholder: "-1 为不限",
    usedTokens: "已消耗",
    quotaRuntime: "运行状态",
    lastResetTime: "最近重置时间",
    nextResetTime: "下次重置时间",
    totalQuotaNoAutoReset: "总额度不自动重置",
    tomorrowMidnight: "明日 00:00",
    nextMonthFirstDay: "下月 1 日 00:00",
    notResetYet: "尚未重置",
    remarkSection: "备注说明",
    remarkContent: "备注内容",
    remarkPlaceholder: "描述该配置的应用对象或特殊场景...",
    cancel: "取 消",
    saveConfig: "保 存 配 置",
    total: "总额",
    daily: "日限",
    monthly: "月限",
    notSet: "未设置",
    systemLocked: "系统锁定",
    configNameRequired: "配置名称不能为空",
    modelIdRequired: "模型ID不能为空",
    userIdRequired: "必须选择归属账号以统计用量",
    limitTypeRequired: "限制类型不能为空",
    updateSuccess: "修改成功",
    addSuccess: "新增成功",
    deleteConfirm: "是否确认删除该 AI 配置？",
    deleteSuccess: "删除成功"
  },
  en_US: {
    configName: "Config Name",
    enterName: "Enter name",
    modelId: "Model ID",
    enterModelId: "Enter model ID",
    status: "Status",
    configStatus: "Config status",
    normal: "Enabled",
    disabled: "Disabled",
    search: "Search",
    reset: "Reset",
    addConfig: "Add Config",
    edit: "Edit",
    delete: "Delete",
    model: "Model",
    coreCapabilities: "Core Capabilities",
    streamOutput: "Streaming",
    multiTurn: "Multi-turn",
    showThinking: "Show Thinking",
    incrementalOutput: "Incremental",
    thoughtParam: "Thought Params",
    noCapabilities: "No special capabilities",
    quotaStatus: "Quota",
    unlimited: "Unlimited",
    default: "Default",
    regular: "Regular",
    operation: "Actions",
    addTitle: "Add AI Config",
    editTitle: "Edit AI Config",
    baseInfo: "Basic Info",
    configNamePlaceholder: "E.g. Default policy / Sub-account only",
    ownerAccount: "Owner Account",
    ownerAccountPlaceholder: "Must select to track tokens",
    defaultConfig: "Default Config",
    globalDefault: "Global Default",
    accountOnly: "Account Only",
    defaultTip: "Determined by owner account",
    modelAndCapabilities: "AI Model and Capabilities",
    selectOrEnterModelId: "Select or enter model ID",
    qwenPlusLabel: "qwen-plus (Alibaba Cloud)",
    qwenMaxLabel: "qwen-max (Alibaba Cloud)",
    qwenLongLabel: "qwen-long (Alibaba Cloud)",
    multiTurnSession: "Multi-turn Chat",
    thinkingProcess: "Thinking Process",
    businessIdentity: "Business Identity",
    assistantName: "Assistant Name",
    assistantNamePlaceholder: "E.g. Xiaole Assistant",
    factoryName: "Vendor Name",
    factoryNamePlaceholder: "E.g. Wutu Intelligence",
    quotaControl: "Quota Control",
    limitType: "Limit Type",
    selectType: "Select type",
    totalQuota: "Total Quota",
    dailyQuota: "Daily Quota",
    monthlyQuota: "Monthly Quota",
    maxToken: "Max Tokens",
    unlimitedPlaceholder: "-1 means unlimited",
    usedTokens: "Used",
    quotaRuntime: "Runtime Status",
    lastResetTime: "Last reset time",
    nextResetTime: "Next reset time",
    totalQuotaNoAutoReset: "No auto reset for total quota",
    tomorrowMidnight: "Tomorrow 00:00",
    nextMonthFirstDay: "First day of next month 00:00",
    notResetYet: "Not reset yet",
    remarkSection: "Remarks",
    remarkContent: "Remark",
    remarkPlaceholder: "Describe applicable users or special scenarios...",
    cancel: "Cancel",
    saveConfig: "Save Config",
    total: "Total",
    daily: "Daily",
    monthly: "Monthly",
    notSet: "Not set",
    systemLocked: "Locked",
    configNameRequired: "Config name is required",
    modelIdRequired: "Model ID is required",
    userIdRequired: "Must select an account to track usage",
    limitTypeRequired: "Limit type is required",
    updateSuccess: "Updated successfully",
    addSuccess: "Added successfully",
    deleteConfirm: "Are you sure you want to delete this AI config?",
    deleteSuccess: "Deleted successfully"
  }
};

function tConfig(key) {
  const lang = locale.value || "zh_CN";
  return configMessages[lang]?.[key] || configMessages.zh_CN[key] || key;
}

const configList = ref([]);
const modelOptions = ref([]);
const modelOptionsLoading = ref(false);
const userList = ref([]);
const open = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const titleKey = ref("");

const data = reactive({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    userId: null,
    configName: null,
    modelId: null,
    status: null,
  }
});

const { queryParams, form } = toRefs(data);
const queryLabelWidth = computed(() => locale.value === "en_US" ? "110px" : "70px");
const formLabelWidth = computed(() => locale.value === "en_US" ? "150px" : "110px");
const rules = computed(() => ({
  configName: [{ required: true, message: tConfig("configNameRequired"), trigger: "blur" }],
  modelId: [{ required: true, message: tConfig("modelIdRequired"), trigger: "blur" }],
  userId: [{ required: true, message: tConfig("userIdRequired"), trigger: "change" }],
  limitType: [{ required: true, message: tConfig("limitTypeRequired"), trigger: "change" }],
}));

function getList() {
  loading.value = true;
  listConfig(queryParams.value).then(response => {
    configList.value = response.rows;
    total.value = response.total;
    loading.value = false;
  });
}

function getModelOptions() {
  modelOptionsLoading.value = true;
  return listModel({
    pageNum: 1,
    pageSize: 1000,
    status: "0"
  }).then(response => {
    modelOptions.value = response.rows || [];
  }).finally(() => {
    modelOptionsLoading.value = false;
  });
}

function getDefaultModelId() {
  return modelOptions.value.find(model => model?.modelCode)?.modelCode || null;
}



function hasCapabilities(row) {
  return row.streamEnabled || row.multiTurnEnabled || row.enableThinking || row.incrementalOutput || row.hasThoughts;
}

/** 翻译用户名称 */
function parseUserName(userId) {
  if (!userId) return "-";
  if (isAdminConfig(userId)) return "管理员";
  const user = userList.value.find(u => u.userId === userId);
  return user ? (user.nickName || user.userName) : userId;
}

function getLimitTypeText(limitType) {
  const typeMap = {
    1: tConfig("total"),
    2: tConfig("daily"),
    3: tConfig("monthly")
  };
  return typeMap[limitType] || tConfig("notSet");
}

function formatToken(value) {
  return Number(value || 0).toLocaleString();
}

function formatDateTime(value) {
  if (!value) {
    return tConfig("notResetYet");
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  const pad = num => String(num).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function getNextResetText(limitType) {
  if (limitType === 2) {
    return tConfig("tomorrowMidnight");
  }
  if (limitType === 3) {
    return tConfig("nextMonthFirstDay");
  }
  return tConfig("totalQuotaNoAutoReset");
}

function getQuotaPercent(row) {
  if (!row.maxTokens || row.maxTokens === -1) {
    return 0;
  }
  const percent = Math.round((Number(row.usedTokens || 0) / Number(row.maxTokens)) * 100);
  return Math.min(percent, 100);
}

function getQuotaStatus(row) {
  const percent = getQuotaPercent(row);
  if (percent >= 100) {
    return "exception";
  }
  if (percent >= 80) {
    return "warning";
  }
  return undefined;
}

function getUserList() {
  // 查询用户列表，加载前1000个用户作为下拉选项，并过滤掉 admin 超级管理员
  listUser({ pageNum: 1, pageSize: 1000 }).then(response => {
    userList.value = response.rows.filter(user => {
      if (isAdminConfig(user.userId)) return false;
      return user.userName !== 'admin' && user.userId !== 1;
    });
  });
}

function cancel() {
  open.value = false;
  reset();
}

function reset() {
  form.value = {
    id: null,
    userId: null,
    configName: null,
    modelId: getDefaultModelId(),
    streamEnabled: 1,
    multiTurnEnabled: 1,
    incrementalOutput: 1,
    enableThinking: 1,
    hasThoughts: 1,
    factoryName: "",
    assistantName: "",
    limitType: 1,
    maxTokens: 50000,
    usedTokens: 0,
    lastResetTime: null,
    isDefault: "N",
    status: "0",
    remark: null
  };
  proxy.resetForm("configRef");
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
  single.value = selection.length != 1;
  multiple.value = !selection.length;
}

function handleAdd() {
  reset();
  open.value = true;
  titleKey.value = "addTitle";
}

function handleGuideAdd() {
  if (route.query.openAdd !== "1") {
    return;
  }
  reset();
  const userId = Number(route.query.userId);
  const userName = route.query.userName || "";
  const nickName = route.query.nickName || "";
  if (!Number.isNaN(userId)) {
    form.value.userId = userId;
    
    // 如果是刚创建的新用户，本地列表可能还没刷新，我们手动把它推进去，保证下拉框能回显名字
    const existingUser = userList.value.find(u => u.userId === userId);
    if (!existingUser) {
      userList.value.push({
        userId: userId,
        userName: userName,
        nickName: nickName
      });
    }
  }
  form.value.configName = nickName || userName ? `${nickName || userName} AI助手` : "账号 AI助手";
  form.value.assistantName = "小乐助";
  form.value.factoryName = nickName || userName || "";
  open.value = true;
  titleKey.value = "addTitle";
  
  // 清除 url 上的全部引导标记，防止页面刷新或切换回来再次弹窗，保持地址栏干净
  const newQuery = { ...route.query };
  delete newQuery.openAdd;
  delete newQuery.userId;
  delete newQuery.userName;
  delete newQuery.nickName;
  router.replace({ query: newQuery }).catch(() => {});
}

watch(() => route.query.openAdd, (newVal) => {
  if (newVal === "1") {
    handleGuideAdd();
  }
});

function handleUpdate(row) {
  reset();
  const _id = row.id || ids.value;
  getConfig(_id).then(response => {
    form.value = response.data;
    open.value = true;
    titleKey.value = "editTitle";
  });
}

function submitForm() {
  proxy.$refs["configRef"].validate(valid => {
    if (valid) {
      if (form.value.id != null) {
        updateConfig(form.value).then(() => {
          proxy.$modal.msgSuccess(tConfig("updateSuccess"));
          open.value = false;
          getList();
        });
      } else {
        addConfig(form.value).then(() => {
          proxy.$modal.msgSuccess(tConfig("addSuccess"));
          open.value = false;
          getList();
        });
      }
    }
  });
}

function handleDelete(row) {
  const _ids = row.id || ids.value;
  proxy.$modal.confirm(tConfig("deleteConfirm")).then(() => {
    return delConfig(_ids);
  }).then(() => {
    getList();
    proxy.$modal.msgSuccess(tConfig("deleteSuccess"));
  }).catch(() => {});
}

/** 行样式控制：停用状态整行变灰 */
function tableRowClassName({ row }) {
  if (row.status === '1') {
    return 'row-disabled';
  }
  return '';
}

getUserList();
getList();
getModelOptions().finally(() => {
  handleGuideAdd();
});
</script>

<style lang="scss">
.ai-config-dialog .el-dialog {
  width: min(780px, 92vw) !important;
  border-radius: 8px !important;
  overflow: hidden !important;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.12) !important;
}

/** 停用行样式优化 */
.el-table .row-disabled {
  background-color: #f9fafb !important;
  color: #94a3b8;

  td.el-table__cell {
    opacity: 0.65;
    filter: grayscale(0.9);
    transition: all 0.3s ease;
  }

  &:hover td.el-table__cell {
    opacity: 0.85;
    filter: grayscale(0.3);
  }

  .el-tag {
    filter: grayscale(1);
    opacity: 0.8;
  }
}

.ai-config-dialog .el-dialog__header {
  background: #ffffff !important;
  border-bottom: 1px solid #ebeef5 !important;
  color: #303133 !important;
  padding: 18px 56px 18px 24px !important;
  position: relative !important;
  margin-right: 0 !important;
}

.ai-config-dialog .el-dialog__title {
  color: #303133 !important;
  font-weight: 600 !important;
  font-size: 18px !important;
  margin: 0 !important;
}

.ai-config-dialog .el-dialog__headerbtn {
  position: absolute !important;
  right: 20px !important;
  top: 50% !important;
  transform: translateY(-50%) !important;
}

.ai-config-dialog .el-dialog__headerbtn .el-dialog__close {
  color: #909399 !important;
  font-size: 18px !important;
  transition: all 0.3s ease !important;
}

.ai-config-dialog .el-dialog__headerbtn:hover .el-dialog__close {
  color: #409eff !important;
}

.ai-config-dialog .el-dialog__body {
  padding: 0 !important;
  background: #f5f7fa !important;
  max-height: 64vh !important;
  overflow-y: auto !important;
}

.ai-config-dialog .el-dialog__body::-webkit-scrollbar {
  width: 6px;
}

.ai-config-dialog .el-dialog__body::-webkit-scrollbar-thumb {
  background: #e2e8f0;
  border-radius: 10px;
}

.user-info-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #606266;
  font-weight: 500;

  .el-icon {
    color: #409eff;
    font-size: 16px;
  }
}

.ai-config-dialog .el-dialog__footer {
  background: #ffffff !important;
  border-top: 1px solid #ebeef5 !important;
  padding: 16px 24px !important;
  border-radius: 0 0 8px 8px !important;
}
</style>

<style lang="scss" scoped>
.ai-config-form {
  padding: 18px;

  :deep(.el-form-item__label) {
    white-space: nowrap;
  }

  .form-section {
    background: white;
    border-radius: 8px;
    padding: 18px 18px 2px;
    margin-bottom: 12px;
    border: 1px solid #ebeef5;

    .section-title {
      display: flex;
      align-items: center;
      margin-bottom: 16px;
      color: #303133;
      font-weight: 600;

      .el-icon {
        margin-right: 8px;
        font-size: 18px;
        color: #409eff;
      }
    }
  }
}

.ai-config-query {
  :deep(.el-form-item__label) {
    white-space: nowrap;
  }
}

.quota-display {
  display: flex;
  flex-direction: column;
  gap: 6px;

  .quota-line {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }

  .quota-type {
    font-size: 11px;
    color: #909399;
  }

  :deep(.el-progress) {
    width: 130px;
    margin: 0 auto;
  }
}

.quota-runtime {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;

  .quota-runtime-item {
    min-width: 0;
    padding: 12px;
    border: 1px solid #ebeef5;
    border-radius: 8px;
    background: #fafafa;
  }

  .quota-runtime-label {
    display: block;
    margin-bottom: 8px;
    color: #909399;
    font-size: 12px;
  }

  strong {
    display: block;
    overflow: hidden;
    color: #303133;
    font-size: 14px;
    font-weight: 600;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.capability-tags {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
  justify-content: center;
}

.model-option {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.model-option__name {
  min-width: 0;
  overflow: hidden;
  color: #303133;
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.model-option__code {
  flex: none;
  color: #909399;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
  font-size: 12px;
}

.model-option__provider {
  flex: none;
  color: #409eff;
  font-size: 12px;
}

.form-tip {
  margin-left: 8px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.submit-btn {
  min-width: 120px;

  &:hover {
    opacity: 0.9;
    color: white;
  }
}

@media (max-width: 768px) {
  .ai-config-form {
    padding: 12px;

    .form-section {
      padding: 14px 14px 1px;
    }
  }

  .form-tip {
    display: block;
    margin: 4px 0 0;
  }

  .quota-runtime {
    grid-template-columns: 1fr;
  }
}
</style>

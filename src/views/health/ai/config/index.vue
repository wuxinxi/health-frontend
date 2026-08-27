<template>
  <div class="app-container">
    <!-- 搜索栏 -->
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" :label-width="queryLabelWidth"
      class="ai-config-query">
      <el-form-item :label="$t('aiConfig.configName')" prop="configName">
        <el-input v-model="queryParams.configName" :placeholder="$t('aiConfig.enterName')" clearable
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item :label="$t('aiConfig.modelId')" prop="modelId">
        <el-input v-model="queryParams.modelId" :placeholder="$t('aiConfig.enterModelId')" clearable
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item :label="$t('common.status')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="$t('aiConfig.configStatus')" clearable style="width: 150px">
          <el-option :label="$t('aiConfig.normal')" value="0" />
          <el-option :label="$t('aiConfig.disabled')" value="1" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">{{ $t('common.search') }}</el-button>
        <el-button icon="Refresh" @click="resetQuery">{{ $t('common.reset') }}</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['ai:config:add']">{{
          $t('aiConfig.addConfig') }}</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate"
          v-hasPermi="['ai:config:edit']">{{ $t('common.edit') }}</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete"
          v-hasPermi="['ai:config:remove']">{{ $t('common.delete') }}</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="warning" plain icon="MagicStick" @click="handleInitMerchantDefaults"
          v-hasRole="['admin']">{{ $t('aiConfig.initMerchantDefaults') }}</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <!-- 数据表格 -->
    <el-table v-loading="loading" :data="configList" @selection-change="handleSelectionChange" border
      :row-class-name="tableRowClassName">
      <el-table-column type="selection" width="55" align="center" :selectable="isRowSelectable" />
      <el-table-column :label="$t('aiConfig.ownerDept')" align="center" min-width="150">
        <template #default="scope">
          <div class="user-info-cell">
            <el-icon>
              <OfficeBuilding />
            </el-icon>
            <span>{{ parseDeptName(scope.row) }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column :label="$t('aiConfig.configName')" align="center" prop="configName" min-width="120"
        show-overflow-tooltip />
      <el-table-column :label="$t('aiConfig.model')" align="center" prop="modelId" min-width="100">
        <template #default="scope">
          <el-tag size="small" effect="plain">{{ scope.row.modelId }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="$t('aiConfig.coreCapabilities')" align="center" min-width="260">
        <template #default="scope">
          <div class="capability-tags">
            <el-tag v-if="scope.row.streamEnabled" type="success" size="small" effect="light">{{ $t('aiConfig.streamOutput')
              }}</el-tag>
            <el-tag v-if="scope.row.multiTurnEnabled" type="primary" size="small" effect="light">{{ $t('aiConfig.multiTurn')
              }}</el-tag>
            <el-tag v-if="scope.row.enableThinking" type="warning" size="small" effect="light">{{
              $t('aiConfig.showThinking') }}</el-tag>
            <el-tag v-if="scope.row.incrementalOutput" type="info" size="small" effect="light">{{
              $t('aiConfig.incrementalOutput') }}</el-tag>
            <el-tag v-if="scope.row.hasThoughts" type="warning" size="small" effect="plain">{{ $t('aiConfig.thoughtParam')
              }}</el-tag>
            <el-tag
              v-for="entitlement in getEnabledEntitlements(scope.row)"
              :key="entitlement.code"
              type="success"
              size="small"
              effect="plain"
            >{{ $t(entitlement.i18nKey) }}</el-tag>
            <el-text v-if="!hasCapabilities(scope.row)" type="info" size="small">{{ $t('aiConfig.noCapabilities')
              }}</el-text>
          </div>
        </template>
      </el-table-column>
      <el-table-column :label="$t('aiConfig.quotaStatus')" align="center" min-width="160">
        <template #default="scope">
          <div class="quota-display">
            <div class="quota-line">
              <span class="quota-type">{{ getLimitTypeText(scope.row.limitType) }}</span>
              <el-text size="small" type="primary">
                {{ formatToken(scope.row.usedTokens) }} / {{ scope.row.maxTokens == -1 ? $t('aiConfig.unlimited') :
                  formatToken(scope.row.maxTokens) }}
              </el-text>
            </div>
            <el-progress v-if="scope.row.maxTokens != -1" :percentage="getQuotaPercent(scope.row)"
              :status="getQuotaStatus(scope.row)" :stroke-width="6" :show-text="false" />
          </div>
        </template>
      </el-table-column>

      <el-table-column :label="$t('common.status')" align="center" prop="status" width="90">
        <template #default="scope">
          <el-tag :type="scope.row.status === '0' ? 'success' : 'danger'" size="small">{{ scope.row.status === '0' ?
            $t('aiConfig.normal') : $t('aiConfig.disabled') }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="$t('views.operation')" align="center" width="150" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['ai:config:edit']">{{
            $t('common.edit') }}</el-button>
          <el-button v-if="!isPlatformConfig(scope.row)" link type="danger" icon="Delete" @click="handleDelete(scope.row)"
            v-hasPermi="['ai:config:remove']">{{ $t('common.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize"
      @pagination="getList" />

    <!-- 弹窗优化：高度限制在 80% -->
    <el-dialog :title="$t('aiConfig.' + titleKey)" v-model="open" width="860px" top="6vh" append-to-body class="ai-config-dialog"
      :close-on-click-modal="false" destroy-on-close>
      <el-form ref="configRef" :model="form" :rules="rules" :label-width="formLabelWidth" class="ai-config-form">
      <el-tabs v-model="activeTab" class="ai-config-tabs">
        <!-- Tab 1: 基础配置 -->
        <el-tab-pane :label="$t('aiConfig.tabBasic')" name="basic">
            <div class="form-section">
              <el-row :gutter="24">
                <el-col :xs="24" :sm="12">
                  <el-form-item :label="$t('aiConfig.configName')" prop="configName">
                    <el-input v-model="form.configName" :placeholder="$t('aiConfig.configNamePlaceholder')">
                      <template #prefix><el-icon><Postcard /></el-icon></template>
                    </el-input>
                  </el-form-item>
                </el-col>
                <el-col :xs="24" :sm="12">
                  <el-form-item :label="$t('aiConfig.ownerDept')" prop="deptId">
	                    <el-tree-select
	                      v-model="form.deptId"
	                      :data="currentDeptOptions"
	                      :props="{ value: 'id', label: 'label', children: 'children' }"
	                      value-key="id"
	                      check-strictly
	                      filterable
	                      :clearable="!editingPlatformRootConfig"
	                      :disabled="editingPlatformRootConfig"
	                      :placeholder="$t('aiConfig.ownerDeptPlaceholder')"
	                      style="width: 100%"
	                    >
                      <template #prefix><el-icon><OfficeBuilding /></el-icon></template>
                    </el-tree-select>
                  </el-form-item>
                </el-col>
                <el-col :xs="24" :sm="12">
                  <el-form-item :label="$t('common.status')">
                    <el-radio-group v-model="form.status">
                      <el-radio label="0">{{ $t('aiConfig.normal') }}</el-radio>
                      <el-radio label="1">{{ $t('aiConfig.disabled') }}</el-radio>
                    </el-radio-group>
                  </el-form-item>
                </el-col>
              </el-row>
            </div>

            <div class="form-section">
              <div class="section-title">
                <el-icon><Cpu /></el-icon>
                <span>{{ $t('aiConfig.chatModelAndCapabilities') }}</span>
              </div>
              <el-row :gutter="24">
                <el-col :span="24">
                  <el-form-item :label="$t('aiConfig.modelId')" prop="modelId">
                    <el-select v-model="form.modelId" filterable :loading="modelOptionsLoading"
                      :placeholder="$t('aiConfig.selectOrEnterModelId')" style="width: 100%">
                      <template #prefix><el-icon><Box /></el-icon></template>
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
                  <el-form-item :label="$t('aiConfig.streamOutput')">
                    <el-switch v-model="form.streamEnabled" :active-value="1" :inactive-value="0" />
                  </el-form-item>
                </el-col>
                <el-col :xs="24" :sm="12" :md="8">
                  <el-form-item :label="$t('aiConfig.multiTurnSession')">
                    <el-switch v-model="form.multiTurnEnabled" :active-value="1" :inactive-value="0" />
                  </el-form-item>
                </el-col>
                <el-col :xs="24" :sm="12" :md="8">
                  <el-form-item :label="$t('aiConfig.thinkingProcess')">
                    <el-switch v-model="form.enableThinking" :active-value="1" :inactive-value="0" />
                  </el-form-item>
                </el-col>
                <el-col :xs="24" :sm="12" :md="8">
                  <el-form-item :label="$t('aiConfig.incrementalOutput')">
                    <el-switch v-model="form.incrementalOutput" :active-value="1" :inactive-value="0" />
                  </el-form-item>
                </el-col>
                <el-col :xs="24" :sm="12" :md="8">
                  <el-form-item :label="$t('aiConfig.thoughtParam')">
                    <el-switch v-model="form.hasThoughts" :active-value="1" :inactive-value="0" />
                  </el-form-item>
                </el-col>
              </el-row>
            </div>

            <div class="form-section">
              <div class="section-title">
                <el-icon><HomeFilled /></el-icon>
                <span>{{ $t('aiConfig.businessIdentity') }}</span>
              </div>
              <el-row :gutter="24">
                <el-col :xs="24" :sm="12">
                  <el-form-item :label="$t('aiConfig.assistantName')" prop="assistantName">
                    <el-input v-model="form.assistantName" :placeholder="$t('aiConfig.assistantNamePlaceholder')">
                      <template #prefix><el-icon><ChatLineRound /></el-icon></template>
                    </el-input>
                  </el-form-item>
                </el-col>
                <el-col :xs="24" :sm="12">
                  <el-form-item :label="$t('aiConfig.factoryName')" prop="factoryName">
                    <el-input v-model="form.factoryName" :placeholder="$t('aiConfig.factoryNamePlaceholder')">
                      <template #prefix><el-icon><OfficeBuilding /></el-icon></template>
                    </el-input>
                  </el-form-item>
                </el-col>
              </el-row>
            </div>
        </el-tab-pane>

        <!-- Tab 2: 能力参数 -->
        <el-tab-pane :label="$t('aiConfig.tabCapabilities')" name="capabilities">
            <div v-for="section in sceneRuntimeSections" :key="section.titleKey" class="form-section">
              <div class="section-title">
                <el-icon><Cpu /></el-icon>
                <span>{{ $t(section.titleKey) }}</span>
              </div>
              <el-alert :title="$t(section.tipKey)" type="info" show-icon :closable="false" class="scene-runtime-tip" />
              <el-row :gutter="24">
                <el-col :xs="24" :sm="12" :md="8">
                  <el-form-item :label="$t('aiConfig.incrementalOutput')">
                    <el-switch v-model="form[section.incrementalOutputField]" :active-value="1" :inactive-value="0" />
                  </el-form-item>
                </el-col>
                <el-col :xs="24" :sm="12" :md="8">
                  <el-form-item :label="$t('aiConfig.thinkingProcess')">
                    <el-switch v-model="form[section.enableThinkingField]" :active-value="1" :inactive-value="0" />
                  </el-form-item>
                </el-col>
                <el-col :xs="24" :sm="12" :md="8">
                  <el-form-item :label="$t('aiConfig.thoughtParam')">
                    <el-switch v-model="form[section.hasThoughtsField]" :active-value="1" :inactive-value="0" />
                  </el-form-item>
                </el-col>
              </el-row>
            </div>

            <!-- 权益能力 -->
            <div class="form-section">
              <div class="section-title">
                <el-icon><ChatLineRound /></el-icon>
                <span>{{ $t('aiConfig.entitlementCapabilities') }}</span>
              </div>
              <div class="entitlement-tier">
                <div class="entitlement-tier__header">
                  <span class="entitlement-tier__label">{{ $t('aiConfig.basicEntitlements') }}</span>
                </div>
                <div class="entitlement-grid">
                  <div v-for="entitlement in basicEntitlements" :key="entitlement.code" class="entitlement-card is-basic">
                    <div class="entitlement-card__main">
                      <strong>{{ $t(entitlement.i18nKey) }}</strong>
                    </div>
                  </div>
                </div>
              </div>
              <div class="entitlement-tier entitlement-tier--premium">
                <div class="premium-header">
                  <div class="premium-header__accent"></div>
                  <div class="premium-header__body">
                    <div class="premium-header__icon-wrap">
                      <el-icon class="premium-header__icon"><Trophy /></el-icon>
                    </div>
                    <div class="premium-header__text">
                      <span class="premium-header__title">{{ $t('aiConfig.premiumEntitlements') }}</span>
                      <span class="premium-header__sub">PRO</span>
                    </div>
                    <el-switch v-model="premiumMasterSwitch" :active-value="true" :inactive-value="false"
                      :indeterminate="isPremiumIndeterminate" active-color="#d4a017" class="premium-header__switch" />
                  </div>
                </div>
                <div class="entitlement-grid entitlement-grid--premium">
                  <div v-for="entitlement in premiumEntitlements" :key="entitlement.code"
                    class="entitlement-card entitlement-card--premium" :class="{ 'is-enabled': form[entitlement.legacyField] === 1 }">
                    <div class="premium-card__bar"></div>
                    <div class="entitlement-card__main">
                      <strong>{{ $t(entitlement.i18nKey) }}</strong>
                      <small>{{ entitlement.code }}</small>
                    </div>
                    <el-switch v-model="form[entitlement.legacyField]" :active-value="1" :inactive-value="0" active-color="#d4a017" />
                  </div>
                </div>
              </div>
            </div>
        </el-tab-pane>

        <!-- Tab 3: 知识库 -->
        <el-tab-pane :label="$t('aiConfig.tabKnowledgeBase')" name="knowledge">
            <div class="form-section">
              <el-row :gutter="24">
                <el-col :span="24">
                  <el-form-item :label="$t('aiConfig.chatKnowledgeBaseIds')" prop="chatKnowledgeBaseIds">
                    <el-select v-model="form.chatKnowledgeBaseIds" multiple filterable clearable
                      :placeholder="$t('aiConfig.knowledgeBasePlaceholder')" style="width: 100%" :disabled="!form.deptId">
                      <el-option v-for="item in getKnowledgeBaseOptionsByScene('chat')" :key="item.id"
                        :label="formatKnowledgeBaseOption(item)" :value="String(item.id)" :disabled="isKnowledgeBaseOptionDisabled(item)" />
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item :label="$t('aiConfig.suggestionKnowledgeBaseIds')" prop="suggestionKnowledgeBaseIds">
                    <el-select v-model="form.suggestionKnowledgeBaseIds" multiple filterable clearable
                      :placeholder="$t('aiConfig.knowledgeBasePlaceholder')" style="width: 100%" :disabled="!form.deptId">
                      <el-option v-for="item in getKnowledgeBaseOptionsByScene('ai_suggestion')" :key="item.id"
                        :label="formatKnowledgeBaseOption(item)" :value="String(item.id)" :disabled="isKnowledgeBaseOptionDisabled(item)" />
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item :label="$t('aiConfig.tongueDiagnosisKnowledgeBaseIds')" prop="tongueDiagnosisKnowledgeBaseIds">
                    <el-select v-model="form.tongueDiagnosisKnowledgeBaseIds" multiple filterable clearable
                      :placeholder="$t('aiConfig.knowledgeBasePlaceholder')" style="width: 100%" :disabled="!form.deptId">
                      <el-option v-for="item in getKnowledgeBaseOptionsByScene('tongue_diagnosis')" :key="item.id"
                        :label="formatKnowledgeBaseOption(item)" :value="String(item.id)" :disabled="isKnowledgeBaseOptionDisabled(item)" />
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item :label="$t('aiConfig.riskAssessmentKnowledgeBaseIds')" prop="riskAssessmentKnowledgeBaseIds">
                    <el-select v-model="form.riskAssessmentKnowledgeBaseIds" multiple filterable clearable
                      :placeholder="$t('aiConfig.knowledgeBasePlaceholder')" style="width: 100%" :disabled="!form.deptId">
                      <el-option v-for="item in getKnowledgeBaseOptionsByScene('risk_assessment')" :key="item.id"
                        :label="formatKnowledgeBaseOption(item)" :value="String(item.id)" :disabled="isKnowledgeBaseOptionDisabled(item)" />
                    </el-select>
                  </el-form-item>
                </el-col>
              </el-row>
            </div>
        </el-tab-pane>

        <!-- Tab 4: 额度 & 备注 -->
        <el-tab-pane :label="$t('aiConfig.tabQuota')" name="quota">
            <div class="form-section">
              <div class="section-title">
                <el-icon><Coin /></el-icon>
                <span>{{ $t('aiConfig.quotaControl') }}</span>
              </div>
              <el-row :gutter="24">
                <el-col :xs="24" :sm="12">
                  <el-form-item :label="$t('aiConfig.limitType')" prop="limitType">
                    <el-select v-model="form.limitType" :placeholder="$t('aiConfig.selectType')" style="width: 100%">
                      <template #prefix><el-icon><Timer /></el-icon></template>
                      <el-option :label="$t('aiConfig.totalQuota')" :value="1" />
                      <el-option :label="$t('aiConfig.dailyQuota')" :value="2" />
                      <el-option :label="$t('aiConfig.monthlyQuota')" :value="3" />
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :xs="24" :sm="12">
                  <el-form-item :label="$t('aiConfig.maxToken')" prop="maxTokens">
                    <el-input-number v-model="form.maxTokens" :min="-1" style="width: 100%"
                      :placeholder="$t('aiConfig.unlimitedPlaceholder')" />
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <div class="quota-sub-label">{{ $t('aiConfig.countInTotalLabel') }}</div>
                </el-col>
                <el-col :xs="24" :sm="12">
                  <el-form-item :label="$t('aiConfig.tongueDiagnosisCountInTotal')">
                    <el-switch v-model="form.tongueDiagnosisCountInTotal" :active-value="1" :inactive-value="0" />
                  </el-form-item>
                </el-col>
                <el-col :xs="24" :sm="12">
                  <el-form-item :label="$t('aiConfig.riskAssessmentCountInTotal')">
                    <el-switch v-model="form.riskAssessmentCountInTotal" :active-value="1" :inactive-value="0" />
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item :label="$t('aiConfig.quotaRuntime')">
                    <div class="quota-runtime">
                      <div class="quota-runtime-item">
                        <span class="quota-runtime-label">{{ $t('aiConfig.usedTokens') }}</span>
                        <strong>{{ formatToken(form.usedTokens) }}</strong>
                      </div>
                      <div class="quota-runtime-item">
                        <span class="quota-runtime-label">{{ $t('aiConfig.lastResetTime') }}</span>
                        <strong>{{ formatDateTime(form.lastResetTime) }}</strong>
                      </div>
                      <div class="quota-runtime-item">
                        <span class="quota-runtime-label">{{ $t('aiConfig.nextResetTime') }}</span>
                        <strong>{{ getNextResetText(form.limitType) }}</strong>
                      </div>
                    </div>
                  </el-form-item>
                </el-col>
              </el-row>
            </div>

            <div class="form-section">
              <div class="section-title">
                <el-icon><Document /></el-icon>
                <span>{{ $t('aiConfig.remarkSection') }}</span>
              </div>
              <el-form-item :label="$t('aiConfig.remarkContent')" prop="remark">
                <el-input v-model="form.remark" type="textarea" :rows="3" :placeholder="$t('aiConfig.remarkPlaceholder')"
                  maxlength="500" show-word-limit />
              </el-form-item>
            </div>
        </el-tab-pane>
      </el-tabs>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancel" class="cancel-btn" size="large">
            <el-icon><Close /></el-icon> {{ $t('common.cancel') }}
          </el-button>
          <el-button type="primary" @click="submitForm" class="submit-btn" size="large">
            <el-icon><Check /></el-icon> {{ $t('aiConfig.saveConfig') }}
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Config">
import { listConfig, getConfig, delConfig, addConfig, updateConfig, initMerchantDefaultConfigs } from "@/api/health/ai/config";
import { listKnowledgeBaseOptions } from "@/api/health/ai/knowledgeBase";
import { listModel } from "@/api/health/ai/model";
import { deptTreeSelect } from "@/api/system/user";
import i18n from "@/language";
import { useI18n } from "vue-i18n";
import { AI_ENTITLEMENT_LIST, AI_BASIC_ENTITLEMENTS, AI_PREMIUM_ENTITLEMENTS } from '@/constants/aiEntitlements';
import {
  Postcard, Cpu, Box, HomeFilled, OfficeBuilding,
  ChatLineRound, Coin, Timer, Document, Close, Check, Trophy
} from '@element-plus/icons-vue';

const { proxy } = getCurrentInstance();
const { locale } = useI18n();
const route = useRoute();
const router = useRouter();
const PLATFORM_ROOT_DEPT_ID = 100;

const sceneRuntimeSections = [
  {
    titleKey: 'aiConfig.tongueDiagnosisRuntimeSettings',
    tipKey: 'aiConfig.tongueDiagnosisRuntimeTip',
    incrementalOutputField: 'tongueDiagnosisIncrementalOutput',
    enableThinkingField: 'tongueDiagnosisEnableThinking',
    hasThoughtsField: 'tongueDiagnosisHasThoughts'
  },
  {
    titleKey: 'aiConfig.riskAssessmentRuntimeSettings',
    tipKey: 'aiConfig.riskAssessmentRuntimeTip',
    incrementalOutputField: 'riskAssessmentIncrementalOutput',
    enableThinkingField: 'riskAssessmentEnableThinking',
    hasThoughtsField: 'riskAssessmentHasThoughts'
  }
];

const configList = ref([]);
const modelOptions = ref([]);
const modelOptionsLoading = ref(false);
const knowledgeBaseOptions = ref([]);
const deptOptions = ref([]);
const open = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const titleKey = ref("");
const activeTab = ref("basic");
const originalQuotaState = ref(null);
const quotaTypeResetWarned = ref(false);
const editingPlatformRootConfig = ref(false);
const aiEntitlements = AI_ENTITLEMENT_LIST;
const basicEntitlements = AI_BASIC_ENTITLEMENTS;
const premiumEntitlements = AI_PREMIUM_ENTITLEMENTS;

/** 高级权益总开关：true / false */
const premiumMasterSwitch = computed({
  get() {
    const enabledCount = premiumEntitlements.filter(e => form.value[e.legacyField] === 1).length;
    return enabledCount === premiumEntitlements.length;
  },
  set(val) {
    premiumEntitlements.forEach(e => {
      form.value[e.legacyField] = val ? 1 : 0;
    });
  }
});

const isPremiumIndeterminate = computed(() => {
  const enabledCount = premiumEntitlements.filter(e => form.value[e.legacyField] === 1).length;
  return enabledCount > 0 && enabledCount < premiumEntitlements.length;
});

const data = reactive({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    deptId: null,
    configName: null,
    modelId: null,
    status: null,
  }
});

const { queryParams, form } = toRefs(data);
const queryLabelWidth = computed(() => locale.value === "zh_CN" ? "86px" : "110px");
const formLabelWidth = computed(() => locale.value === "zh_CN" ? "110px" : "150px");
const currentDeptOptions = computed(() => {
  if (!editingPlatformRootConfig.value) {
    return deptOptions.value;
  }
  if (findDeptLabel(form.value.deptId)) {
    return deptOptions.value;
  }
  return [{
    id: form.value.deptId,
    label: form.value.deptName || parseDeptName(form.value),
    disabled: true
  }];
});
const rules = computed(() => ({
  configName: [{ required: true, message: i18n.global.t("aiConfig.configNameRequired"), trigger: "blur" }],
  modelId: [{ required: true, message: i18n.global.t("aiConfig.modelIdRequired"), trigger: "blur" }],
  deptId: [{ required: true, message: i18n.global.t("aiConfig.deptIdRequired"), trigger: "change" }],
  limitType: [{ required: true, message: i18n.global.t("aiConfig.limitTypeRequired"), trigger: "change" }],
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
  return row.streamEnabled || row.multiTurnEnabled || row.enableThinking || row.incrementalOutput || row.hasThoughts
    || getEnabledEntitlements(row).length > 0;
}

function getEnabledEntitlements(row) {
  return aiEntitlements.filter(entitlement => row?.[entitlement.legacyField]);
}

function isPlatformConfig(row) {
  if (!row) return false;
  return String(row.deptId) === String(PLATFORM_ROOT_DEPT_ID);
}

/** 翻译机构名称 */
function parseDeptName(row) {
  if (!row?.deptId) {
    return "-";
  }
  return row.deptName || findDeptLabel(row.deptId) || row.deptId;
}

function findDeptLabel(deptId, nodes = deptOptions.value) {
  for (const node of nodes || []) {
    if (String(node.id) === String(deptId)) {
      return node.label;
    }
    const childLabel = findDeptLabel(deptId, node.children || []);
    if (childLabel) {
      return childLabel;
    }
  }
  return "";
}

function getLimitTypeText(limitType) {
  const typeMap = {
    1: i18n.global.t("aiConfig.total"),
    2: i18n.global.t("aiConfig.daily"),
    3: i18n.global.t("aiConfig.monthly")
  };
  return typeMap[limitType] || i18n.global.t("aiConfig.notSet");
}

function formatToken(value) {
  return Number(value || 0).toLocaleString();
}

function formatDateTime(value) {
  if (!value) {
    return i18n.global.t("aiConfig.notResetYet");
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
    return i18n.global.t("aiConfig.tomorrowMidnight");
  }
  if (limitType === 3) {
    return i18n.global.t("aiConfig.nextMonthFirstDay");
  }
  return i18n.global.t("aiConfig.totalQuotaNoAutoReset");
}

function shouldUsePeriodQuota(limitType) {
  return Number(limitType) === 2 || Number(limitType) === 3;
}

function getCurrentDateTimeText() {
  return formatDateTime(new Date());
}

function rememberOriginalQuotaState(config) {
  originalQuotaState.value = {
    limitType: config?.limitType ?? null,
    usedTokens: config?.usedTokens ?? 0,
    lastResetTime: config?.lastResetTime || null
  };
  quotaTypeResetWarned.value = false;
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

function getKnowledgeBaseOptions() {
  if (!form.value.deptId) {
    knowledgeBaseOptions.value = [];
    return Promise.resolve();
  }
  return listKnowledgeBaseOptions({ deptId: form.value.deptId }).then(response => {
    knowledgeBaseOptions.value = response.data || [];
  }).catch(() => {
    knowledgeBaseOptions.value = [];
  });
}

function formatKnowledgeBaseOption(item) {
  if (!item) return "";
  const label = item.name ? `${item.name} (${item.pipelineId || item.id})` : String(item.id);
  if (item.grantStatus === "expired") {
    return `${label} - 已过期`;
  }
  if (item.grantStatus === "not_started") {
    return `${label} - 未生效`;
  }
  return label;
}

function isKnowledgeBaseOptionDisabled(item) {
  return item?.grantAvailable === false;
}

function isKnowledgeBaseAllowedForScene(item, sceneType) {
  if (!item || !sceneType) {
    return true;
  }
  const sceneScope = item.sceneScope || "all";
  return String(sceneScope)
    .split(/[,，;；\s]+/)
    .filter(Boolean)
    .some(scope => scope.toLowerCase() === "all" || scope.toLowerCase() === sceneType);
}

function getKnowledgeBaseOptionsByScene(sceneType) {
  return knowledgeBaseOptions.value.filter(item => isKnowledgeBaseAllowedForScene(item, sceneType));
}

function parseKnowledgeBaseIds(value) {
  if (Array.isArray(value)) {
    return value.map(item => String(item));
  }
  if (!value) {
    return [];
  }
  return String(value).split(/[,，;；\s]+/).filter(Boolean);
}

function serializeKnowledgeBaseIds(value) {
  return parseKnowledgeBaseIds(value).join(",");
}

function normalizeFormKnowledgeBaseFields(target) {
  target.chatKnowledgeBaseIds = serializeKnowledgeBaseIds(target.chatKnowledgeBaseIds);
  target.suggestionKnowledgeBaseIds = serializeKnowledgeBaseIds(target.suggestionKnowledgeBaseIds);
  target.tongueDiagnosisKnowledgeBaseIds = serializeKnowledgeBaseIds(target.tongueDiagnosisKnowledgeBaseIds);
  target.riskAssessmentKnowledgeBaseIds = serializeKnowledgeBaseIds(target.riskAssessmentKnowledgeBaseIds);
  return target;
}

function hydrateFormKnowledgeBaseFields(target) {
  target.chatKnowledgeBaseIds = parseKnowledgeBaseIds(target.chatKnowledgeBaseIds);
  target.suggestionKnowledgeBaseIds = parseKnowledgeBaseIds(target.suggestionKnowledgeBaseIds);
  target.tongueDiagnosisKnowledgeBaseIds = parseKnowledgeBaseIds(target.tongueDiagnosisKnowledgeBaseIds);
  target.riskAssessmentKnowledgeBaseIds = parseKnowledgeBaseIds(target.riskAssessmentKnowledgeBaseIds);
  return target;
}

function hydrateSceneRuntimeDefaults(target) {
  const defaults = {
    tongueDiagnosisIncrementalOutput: 1,
    tongueDiagnosisEnableThinking: 0,
    tongueDiagnosisHasThoughts: 0,
    riskAssessmentIncrementalOutput: 1,
    riskAssessmentEnableThinking: 0,
    riskAssessmentHasThoughts: 0
  };
  Object.keys(defaults).forEach(key => {
    if (target[key] == null) {
      target[key] = defaults[key];
    }
  });
  return target;
}

function clearSelectedKnowledgeBases() {
  form.value.chatKnowledgeBaseIds = [];
  form.value.suggestionKnowledgeBaseIds = [];
  form.value.tongueDiagnosisKnowledgeBaseIds = [];
  form.value.riskAssessmentKnowledgeBaseIds = [];
}

function validateKnowledgeBaseScenes() {
  const sceneFields = [
    { key: "chatKnowledgeBaseIds", sceneType: "chat", label: i18n.global.t("aiConfig.chatKnowledgeBaseIds") },
    { key: "suggestionKnowledgeBaseIds", sceneType: "ai_suggestion", label: i18n.global.t("aiConfig.suggestionKnowledgeBaseIds") },
    { key: "tongueDiagnosisKnowledgeBaseIds", sceneType: "tongue_diagnosis", label: i18n.global.t("aiConfig.tongueDiagnosisKnowledgeBaseIds") },
    { key: "riskAssessmentKnowledgeBaseIds", sceneType: "risk_assessment", label: i18n.global.t("aiConfig.riskAssessmentKnowledgeBaseIds") }
  ];
  for (const field of sceneFields) {
    const ids = parseKnowledgeBaseIds(form.value[field.key]);
    for (const id of ids) {
      const item = knowledgeBaseOptions.value.find(option => String(option.id) === String(id));
      if (!item || !isKnowledgeBaseAllowedForScene(item, field.sceneType)) {
        proxy.$modal.msgError(`${field.label}存在不适用当前场景的知识库，请重新选择`);
        return false;
      }
      if (isKnowledgeBaseOptionDisabled(item)) {
        proxy.$modal.msgError(`${field.label}存在已过期或未生效的知识库，请重新选择`);
        return false;
      }
    }
  }
  return true;
}

function getDeptOptions() {
  return deptTreeSelect().then(response => {
    deptOptions.value = filterManualConfigDeptOptions(response.data || []);
  });
}

function filterManualConfigDeptOptions(nodes = []) {
  const result = [];
  for (const node of nodes) {
    const children = filterManualConfigDeptOptions(node.children || []);
    if (String(node.id) === String(PLATFORM_ROOT_DEPT_ID)) {
      result.push(...children);
      continue;
    }
    result.push({ ...node, children });
  }
  return result;
}

function getDefaultForm() {
  return {
    id: null,
    deptId: null,
    configName: null,
    modelId: getDefaultModelId(),
    streamEnabled: 1,
    multiTurnEnabled: 1,
    incrementalOutput: 1,
    enableThinking: 0,
    hasThoughts: 0,
    cloudAiChatEnabled: 1,
    cloudAiImageEnabled: 0,
    cloudAiFileEnabled: 0,
    cloudAiTtsEnabled: 0,
    tongueDiagnosisChatEnabled: 0,
    riskAssessmentChatEnabled: 0,
    tongueDiagnosisIncrementalOutput: 1,
    tongueDiagnosisEnableThinking: 0,
    tongueDiagnosisHasThoughts: 0,
    riskAssessmentIncrementalOutput: 1,
    riskAssessmentEnableThinking: 0,
    riskAssessmentHasThoughts: 0,
    factoryName: "",
    assistantName: "",
    chatKnowledgeBaseIds: [],
    suggestionKnowledgeBaseIds: [],
    tongueDiagnosisKnowledgeBaseIds: [],
    riskAssessmentKnowledgeBaseIds: [],
    tongueDiagnosisCountInTotal: 1,
    riskAssessmentCountInTotal: 1,
    limitType: 2,
    maxTokens: 200000,
    usedTokens: 0,
    lastResetTime: null,
    isDefault: "N",
    status: "0",
    remark: null
  };
}

function cancel() {
  open.value = false;
  reset();
}

function reset() {
  originalQuotaState.value = null;
  quotaTypeResetWarned.value = false;
  editingPlatformRootConfig.value = false;
  form.value = getDefaultForm();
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

function isRowSelectable(row) {
  return true;
}

function handleAdd() {
  reset();
  activeTab.value = "basic";
  open.value = true;
  titleKey.value = "addTitle";
}

function handleInitMerchantDefaults() {
  proxy.$modal.confirm(i18n.global.t("aiConfig.initMerchantDefaultsConfirm")).then(() => {
    return initMerchantDefaultConfigs();
  }).then(response => {
    const data = response.data || {};
    proxy.$modal.msgSuccess(i18n.global.t("aiConfig.initMerchantDefaultsSuccess", {
      created: data.created || 0,
      skippedExisting: data.skippedExisting || 0,
      skippedNoDevice: data.skippedNoDevice || 0
    }));
    getList();
  }).catch(() => {});
}

function handleGuideAdd() {
  if (route.query.openAdd !== "1") {
    return;
  }
  reset();
  const deptId = Number(route.query.deptId);
  const deptName = route.query.deptName || "";
  if (!Number.isNaN(deptId) && String(deptId) !== String(PLATFORM_ROOT_DEPT_ID)) {
    form.value.deptId = deptId;
  }
  form.value.configName = deptName ? `${deptName} AI助手` : "机构 AI助手";
  form.value.assistantName = "小乐助";
  form.value.factoryName = deptName || "";
  open.value = true;
  getKnowledgeBaseOptions();
  titleKey.value = "addTitle";
  
  // 清除 url 上的全部引导标记，防止页面刷新或切换回来再次弹窗，保持地址栏干净
  const newQuery = { ...route.query };
  delete newQuery.openAdd;
  delete newQuery.deptId;
  delete newQuery.deptName;
  router.replace({ query: newQuery }).catch(() => {});
}

watch(() => route.query.openAdd, (newVal) => {
  if (newVal === "1") {
    handleGuideAdd();
  }
});

watch(() => form.value.deptId, (newDeptId, oldDeptId) => {
  if (!open.value) {
    return;
  }
  if (oldDeptId && String(newDeptId) !== String(oldDeptId)) {
    clearSelectedKnowledgeBases();
  }
  getKnowledgeBaseOptions();
});

watch(() => form.value.limitType, (newLimitType) => {
  if (!open.value || form.value.id == null || !originalQuotaState.value) {
    return;
  }
  const originalLimitType = Number(originalQuotaState.value.limitType);
  const nextLimitType = Number(newLimitType);
  if (!Number.isFinite(originalLimitType) || !Number.isFinite(nextLimitType)) {
    return;
  }
  if (nextLimitType === originalLimitType) {
    form.value.usedTokens = originalQuotaState.value.usedTokens;
    form.value.lastResetTime = originalQuotaState.value.lastResetTime;
    return;
  }

  form.value.usedTokens = 0;
  form.value.lastResetTime = shouldUsePeriodQuota(nextLimitType) ? getCurrentDateTimeText() : null;
  if (!quotaTypeResetWarned.value) {
    proxy.$modal.msgWarning(i18n.global.t("aiConfig.limitTypeResetWarning"));
    quotaTypeResetWarned.value = true;
  }
});

function handleUpdate(row) {
  reset();
  const _id = row.id || ids.value;
  getConfig(_id).then(response => {
	    const detail = hydrateSceneRuntimeDefaults(hydrateFormKnowledgeBaseFields(response.data || {}));
	    rememberOriginalQuotaState(detail);
	    editingPlatformRootConfig.value = isPlatformConfig(detail);
	    form.value = { ...getDefaultForm(), ...detail };
    getKnowledgeBaseOptions();
    activeTab.value = "basic";
    open.value = true;
    titleKey.value = "editTitle";
  });
}

function submitForm() {
  proxy.$refs["configRef"].validate(valid => {
    if (valid) {
      if (!validateKnowledgeBaseScenes()) {
        return;
      }
	      if (String(form.value.deptId) === String(PLATFORM_ROOT_DEPT_ID) && !editingPlatformRootConfig.value) {
	        proxy.$modal.msgError(i18n.global.t("aiConfig.platformRootDeptManualForbidden"));
	        return;
	      }
      // 基础权益始终强制开启
      form.value.cloudAiChatEnabled = 1;
      if (form.value.id != null) {
        updateConfig(normalizeFormKnowledgeBaseFields({ ...form.value })).then(() => {
          proxy.$modal.msgSuccess(i18n.global.t("views.editSuccess"));
          open.value = false;
          getList();
        });
      } else {
        addConfig(normalizeFormKnowledgeBaseFields({ ...form.value })).then(() => {
          proxy.$modal.msgSuccess(i18n.global.t("views.addSuccess"));
          open.value = false;
          getList();
        });
      }
    }
  });
}

function handleDelete(row) {
  const _ids = row.id || ids.value;
  const selectedRows = row?.id ? [row] : configList.value.filter(item => ids.value.includes(item.id));
  if (selectedRows.some(item => isPlatformConfig(item))) {
    proxy.$modal.msgError(i18n.global.t("aiConfig.platformDeleteForbidden"));
    return;
  }
  proxy.$modal.confirm(i18n.global.t("aiConfig.deleteConfirm")).then(() => {
    return delConfig(_ids);
  }).then(() => {
    getList();
    proxy.$modal.msgSuccess(i18n.global.t("views.deleteSuccess"));
  }).catch(() => {});
}

/** 行样式控制：停用状态整行变灰 */
function tableRowClassName({ row }) {
  if (row.status === '1') {
    return 'row-disabled';
  }
  return '';
}

getDeptOptions();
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
  background: #fff !important;
  overflow: hidden !important;
}

.ai-config-tabs {
  :deep(.el-tabs__header) {
    margin: 0;
    padding: 0 20px;
    background: #fff;
    border-bottom: 1px solid #ebeef5;
  }

  :deep(.el-tabs__nav-wrap::after) {
    display: none;
  }

  :deep(.el-tabs__content) {
    max-height: 64vh;
    overflow-y: auto;
    padding: 0;
    background: #fff;
  }

  :deep(.el-tab-pane) {
    padding: 16px 20px;
  }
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
  padding: 0 0 16px;

  :deep(.el-form-item__label) {
    white-space: nowrap;
  }

  .form-section {
    background: white;
    border-radius: 8px;
    padding: 16px 16px 2px;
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

.entitlement-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  padding-bottom: 16px;
}

.entitlement-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-width: 0;
  padding: 14px;
  border: 1px solid #e4edf7;
  border-radius: 8px;
  background: #f8fafc;
  transition: all 0.16s ease;
}

.entitlement-card.is-enabled {
  border-color: rgba(37, 99, 235, 0.22);
  background: linear-gradient(180deg, #ffffff, #eff6ff);
  box-shadow: 0 10px 24px rgba(37, 99, 235, 0.08);
}

.entitlement-card__main {
  min-width: 0;
}

.entitlement-card__main strong {
  display: block;
  color: #1f2937;
  font-size: 14px;
  line-height: 1.4;
}

.entitlement-card__main small {
  display: block;
  margin-top: 4px;
  overflow: hidden;
  color: #94a3b8;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
  font-size: 11px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.entitlement-card.is-basic {
  border-color: rgba(16, 185, 129, 0.25);
  background: linear-gradient(180deg, #ffffff, #ecfdf5);
  grid-column: 1 / -1;
}

/* ── 高级权益 ── */
.entitlement-tier--premium {
  padding: 0;
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid #e5e7eb;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);

  .entitlement-grid--premium {
    padding: 12px 16px 16px;
  }
}

.premium-header {
  position: relative;

  &__accent {
    height: 3px;
    background: linear-gradient(90deg, #d4a017, #f0c75e, #d4a017);
  }

  &__body {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 16px 8px;
  }

  &__icon-wrap {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    background: #f8f4eb;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  &__icon {
    font-size: 18px;
    color: #c8a02d;
  }

  &__text {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  &__title {
    font-size: 14px;
    font-weight: 600;
    color: #303133;
  }

  &__sub {
    font-size: 9px;
    font-weight: 700;
    letter-spacing: 1px;
    color: #c8a02d;
    background: #f8f4eb;
    border: 1px solid #efe5c8;
    padding: 1px 6px 0;
    border-radius: 3px;
    line-height: 1.5;
  }

  &__switch {
    flex-shrink: 0;
  }
}

/* 卡片 */
.entitlement-card--premium {
  position: relative;
  padding-left: 14px;
  border-color: #ebeef5;
  background: #fff;

  .premium-card__bar {
    position: absolute;
    left: 0;
    top: 10px;
    bottom: 10px;
    width: 3px;
    border-radius: 2px;
    background: #e5e7eb;
    transition: background 0.2s, box-shadow 0.2s;
  }

  &.is-enabled {
    border-color: #efe5c8;
    background: #fffdf8;

    .premium-card__bar {
      background: #d4a017;
    }
  }
}

.entitlement-tier {
  margin-bottom: 8px;
}

.entitlement-tier__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
  padding: 0 2px;
}

.entitlement-tier__label {
  font-size: 13px;
  font-weight: 600;
  color: #606266;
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

.scene-runtime-tip {
  margin-bottom: 16px;
  border-radius: 8px;
}

.quota-sub-label {
  font-size: 13px;
  font-weight: 600;
  color: #909399;
  padding: 8px 0 4px;
  border-top: 1px solid #f0f0f0;
  margin-bottom: 4px;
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

<template>
  <div class="app-container">
    <SplitPaneLayout @dept-change="handleDeptChange" ref="splitPaneRef">

      <!-- 右侧设备管理面板 -->
      <!-- selectedDept 由子子组件传入过来的选中的内容 { "id": 103, "label": "大兴疗养院", "disabled": false }-->
      <template #right="{ selectedDept }">
        <!-- <p>当前部门：{{ selectedDept.lable }}</p> -->
        <el-col>
          <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" min-width="68px">
            <el-form-item :label="$t('device.deviceId')" prop="deviceId" label-width="88px">
              <el-input v-model="queryParams.deviceId" :placeholder="$t('device.enterDeviceId')" clearable
                @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('device.appVersion')" prop="appVersion" label-width="88px">
              <el-select v-model="queryParams.appVersion" :placeholder="$t('device.enterAppVersion')" filterable allow-create clearable
                :filter-method="filterVersions" style="width: 150px;" @keyup.enter="handleQuery"
                @change="handleQuery">
                <el-option v-for="v in filteredVersionOptions" :key="v" :label="v" :value="v" />
              </el-select>
            </el-form-item>
            <el-form-item :label="$t('device.businessScene')" prop="businessScene" label-width="88px">
              <el-select v-model="queryParams.businessScene" :placeholder="$t('views.pleaseSelect')" clearable
                style="width: 140px;">
                <el-option v-for="scene in businessSceneOptions" :key="scene.value" :label="scene.label"
                  :value="scene.value" />
              </el-select>
            </el-form-item>
            <el-form-item :label="$t('common.status')" prop="status" label-width="88px">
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
              <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['health:device:add']">{{
                $t('common.add') }}</el-button>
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
            <el-table-column :label="$t('views.serialNumber')" align="center" type="index" width="60" v-if="false" />
            <el-table-column :label="$t('checkups.deviceTypeLabel')" align="center" prop="deviceType" width="180">
              <template #default="scope">
                <dict-tag :options="sys_device_type" :value="scope.row.deviceType" />
              </template>
            </el-table-column>
            <el-table-column :label="$t('device.deviceId')" align="center" prop="deviceId" width="180" />
            <el-table-column :label="$t('device.businessScene')" align="center" prop="businessScene" width="120">
              <template #default="scope">
                <el-tag :type="businessSceneOption(scope.row.businessScene)?.type || 'info'">
                  {{ businessSceneOption(scope.row.businessScene)?.label || $t('device.sceneUnknown') }}
                </el-tag>
              </template>
            </el-table-column>
            <!-- <el-table-column :label="$t('device.deviceFactoryName')" align="center" prop="deviceFactoryName" width="150" /> -->
            <el-table-column :label="$t('device.deviceModelName')" align="center" prop="deviceModelName" width="120" />
            <el-table-column :label="$t('device.inputDept')" align="center" prop="deptId" min-width="150">
              <template #default="scope">
                <span>{{ getDeptNameById(scope.row.deptId) }}</span>
              </template>
            </el-table-column>
            <el-table-column :label="$t('device.remark')" align="center" prop="remark" show-overflow-tooltip
              v-if="false" />
            <el-table-column :label="$t('common.status')" align="center" prop="status" width="80">
              <template #default="scope">
                <dict-tag :options="sys_normal_disable" :value="scope.row.status" />
              </template>
            </el-table-column>
            <el-table-column :label="$t('device.appVersion')" align="center" prop="appVersion" width="80" />
            <el-table-column :label="$t('device.productionTime')" align="center" prop="productionTime" width="120">
              <template #default="scope">
                <span>{{ parseTime(scope.row.createTime, '{y}-{m}-{d}') }}</span>
              </template>
            </el-table-column>
            <el-table-column :label="$t('device.updateTime')" align="center" prop="updateTime" width="160">
              <template #default="scope">
                <span>{{ parseTime(scope.row.updateTime, '{y}-{m}-{d} {h}:{i}:{s}') }}</span>
              </template>
            </el-table-column>
            <el-table-column :label="$t('views.operation')" align="center" class-name="small-padding fixed-width"
              width="310">
              <template #default="scope">
                <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)"
                  v-hasPermi="['health:device:edit']">{{ $t('common.edit') }}</el-button>
                <el-button v-if="isAdmin" link type="primary" icon="Key" @click="handleAiActivation(scope.row)">{{
                  $t('device.aiActivation') }}</el-button>
                <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)"
                  v-hasPermi="['health:device:remove']">{{ $t('common.delete') }}</el-button>
              </template>
            </el-table-column>
          </el-table>

          <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
            :page-sizes="[10, 15, 20, 30, 50]" v-model:limit="queryParams.pageSize" @pagination="getList" />
        </el-col>
      </template>
    </SplitPaneLayout>

    <!-- 添加或修改设备管理对话框 -->
    <el-dialog :title="title" v-model="open" width="800px" append-to-body :close-on-click-modal="false"
      class="device-dialog" :show-close="true" destroy-on-close>

      <el-form ref="deviceRef" :model="form" :rules="rules" label-width="130px" class="device-form">
        <!-- 基本信息卡片 -->
        <div class="form-section">
          <div class="section-title">
            <el-icon>
              <InfoFilled />
            </el-icon>
            <span>{{ $t('views.baseInfo') }}</span>
          </div>
          <el-row :gutter="24">
            <el-col :span="12">
              <el-form-item :label="$t('device.inputDept')" prop="deptId" class="form-item">
                <el-input v-model="selectedDeptName" :placeholder="$t('device.selectInputDept')" readonly
                  @click="showDeptDialog = true" class="dept-input">
                  <template #prefix>
                    <el-icon>
                      <OfficeBuilding />
                    </el-icon>
                  </template>
                  <template #append>
                    <el-button @click="showDeptDialog = true" icon="Search" type="primary" size="small" />
                  </template>
                </el-input>
              </el-form-item>

              <el-form-item :label="$t('checkups.deviceTypeLabel')" prop="deviceType" class="form-item">
                <el-select v-model="form.deviceType" :placeholder="$t('views.pleaseSelect')" class="full-width">
                  <template #prefix>
                    <el-icon>
                      <Cpu />
                    </el-icon>
                  </template>
                  <el-option v-for="item in sys_device_type" :key="item.value" :label="item.label"
                    :value="parseInt(item.value)"></el-option>
                </el-select>
              </el-form-item>

              <el-form-item :label="$t('device.deviceId')" prop="deviceId" class="form-item">
                <el-input v-model="form.deviceId" :placeholder="$t('device.enterDeviceId')" :disabled="form.id != null"
                  class="full-width">
                  <template #prefix>
                    <el-icon>
                      <Key />
                    </el-icon>
                  </template>
                </el-input>
              </el-form-item>
            </el-col>

            <el-col :span="12">
              <el-form-item :label="$t('device.deviceFactoryName')" prop="deviceFactoryName" class="form-item">
                <el-input v-model="form.deviceFactoryName" :placeholder="$t('device.deviceFactoryName')"
                  class="full-width">
                  <template #prefix>
                    <el-icon>
                      <HomeFilled />
                    </el-icon>
                  </template>
                </el-input>
              </el-form-item>

              <el-form-item :label="$t('device.deviceModelName')" prop="deviceModelName" class="form-item">
                <el-input v-model="form.deviceModelName" :placeholder="$t('device.deviceModelName')" class="full-width">
                  <template #prefix>
                    <el-icon>
                      <Box />
                    </el-icon>
                  </template>
                </el-input>
              </el-form-item>

              <el-form-item :label="$t('device.productionTimeTitle')" prop="productionTime" class="form-item">
                <el-date-picker v-model="form.productionTime" type="date" format="YYYY-MM-DD" value-format="YYYY-MM-DD"
                  :placeholder="$t('device.productionTime')" class="full-width">
                  <template #prefix>
                    <el-icon>
                      <Calendar />
                    </el-icon>
                  </template>
                </el-date-picker>
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <!-- 配置信息卡片 -->
        <div class="form-section">
          <div class="section-title">
            <el-icon>
              <Setting />
            </el-icon>
            <span>{{ $t('device.configInfo') }}</span>
            <div v-if="open" class="section-action">
              <DeviceArcSoftLicenseField ref="arcSoftLicenseFieldRef" :key="form.id ?? 'new'"
                v-model="arcSoftLicenseId" :device-pk="form.id" :device-id="form.deviceId" :disabled="savingDevice" />
            </div>
          </div>
          <el-row :gutter="24">
            <el-col :xs="24" :sm="12">
              <el-form-item :label="$t('device.businessScene')" prop="businessScene" class="form-item">
                <div class="scene-field">
                  <el-select v-model="form.businessScene" :placeholder="$t('views.pleaseSelect')" class="full-width">
                    <el-option v-for="scene in businessSceneOptions" :key="scene.value" :label="scene.label"
                      :value="scene.value" />
                  </el-select>
                  <el-tooltip :content="$t('device.thirdPartyParams')" placement="top" :show-after="250">
                    <button type="button" class="scene-options-trigger"
                      :aria-label="$t('device.thirdPartyParams')" @click="thirdPartyParamsOpen = true">
                      <el-icon><Setting /></el-icon>
                    </button>
                  </el-tooltip>
                </div>
                <div v-if="form.businessScene === 'OTHER'" class="business-scene-hint">
                  {{ $t('device.sceneOtherHint') }}
                </div>
              </el-form-item>
            </el-col>
            <el-col :xs="24" :sm="12">
              <el-form-item :label="$t('common.status')" prop="status" class="form-item">
                <el-select v-model="form.status" :placeholder="$t('device.selectStatus')" class="full-width">
                  <template #prefix>
                    <el-icon>
                      <CircleCheck />
                    </el-icon>
                  </template>
                  <el-option v-for="dict in sys_normal_disable" :key="dict.value" :label="dict.label"
                    :value="parseInt(dict.value)"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="24">
            <el-col :xs="24" :sm="12">
              <el-form-item :label="$t('device.forwardFlag')" prop="forwardFlag" class="form-item">
                <el-select v-model="form.forwardFlag" :placeholder="$t('device.forwardFlag')" class="full-width">
                  <template #prefix>
                    <el-icon>
                      <Switch />
                    </el-icon>
                  </template>
                  <el-option v-for="item in booleanDicts()" :key="item.value" :label="item.label"
                    :value="parseInt(item.value)"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :xs="24" :sm="12" v-if="form.forwardFlag === 1">
              <el-form-item :label="$t('forwardPlatform.protocolLabel')" prop="forwardPlatformId" class="form-item">
                <el-select
                  :model-value="form.forwardPlatformId || 0"
                  :loading="forwardPlatformLoading"
                  :placeholder="$t('forwardPlatform.defaultSignProtocol')"
                  class="full-width"
                  @change="handleForwardPlatformChange"
                >
                  <el-option :label="$t('forwardPlatform.defaultSignProtocol')" :value="0" />
                  <el-option
                    v-for="item in forwardPlatformOptions"
                    :key="item.id"
                    :label="`${item.platformName} (${item.authType})`"
                    :value="item.id"
                  />
                  <el-option
                    v-if="form.forwardPlatformId && !forwardPlatformOptions.some(item => item.id === form.forwardPlatformId)"
                    :label="$t('forwardPlatform.currentBoundPlatform', { id: form.forwardPlatformId })"
                    :value="form.forwardPlatformId"
                    disabled
                  />
                </el-select>
                <div v-if="!forwardPlatformLoading && (forwardPlatformLoadFailed || !forwardPlatformOptions.length)" class="forward-protocol-hint" role="status">
                  {{ $t(forwardPlatformLoadFailed ? 'forwardPlatform.optionsLoadFailed' : 'forwardPlatform.noAvailablePlatforms') }}
                </div>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="24" v-if="form.forwardFlag === 1">
            <el-col :xs="24" :sm="24">
              <el-form-item :label="$t('device.forwardUrl')" prop="forwardUrl" class="form-item">
                <el-input
                  v-model="form.forwardUrl"
                  :placeholder="form.forwardPlatformId ? $t('forwardPlatform.deviceUrlOverridePlaceholder') : $t('device.forwardUrl')"
                  class="full-width"
                >
                  <template #prefix>
                    <el-icon :class="{ 'text-success': testStatus }">
                      <Link />
                    </el-icon>
                  </template>
                  <template v-if="form.forwardFlag === 1 && !form.forwardPlatformId" #append>
                    <el-button @click="testForwardUrl" :loading="testing" type="primary"
                      size="small" :disabled="!form.forwardUrl">
                      {{ $t('device.testForwardConnection') }}
                    </el-button>
                  </template>
                </el-input>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="24" v-if="form.forwardFlag === 1">
            <el-col :span="24">
              <el-form-item :label="$t('device.forwardAiFlag')" prop="forwardAiFlag" class="form-item">
                <el-switch v-model="form.forwardAiFlag" :active-value="1" :inactive-value="0"
                  :disabled="!!form.forwardPlatformId && !forwardPlatformOptions.some(item => item.id === form.forwardPlatformId && (!item.payloadAdapter || item.payloadAdapter === 'DEFAULT'))" />
                <div class="forward-protocol-hint">{{ $t('device.forwardAiHint') }}</div>
              </el-form-item>
            </el-col>
          </el-row>

          <!-- 启用模块独立行 -->
          <el-form-item :label="$t('checkups.enableModulesLabel')" prop="enableModules"
            class="form-item modules-form-item">
            <el-checkbox-group v-model="form.enabledModules" class="modules-button-group">
              <el-checkbox-button v-for="item in sys_modules" :key="item.value" :value="item.value">
                {{ item.label }}
              </el-checkbox-button>
            </el-checkbox-group>
          </el-form-item>
        </div>

        <!-- 备注信息卡片 -->
        <div class="form-section">
          <div class="section-title">
            <el-icon>
              <Document />
            </el-icon>
            <span>{{ $t('device.remarkInfo') }}</span>
          </div>
          <el-form-item :label="$t('device.remark')" prop="remark" class="form-item full-width">
            <el-input v-model="form.remark" type="textarea" :rows="4"
              :placeholder="$t('checkups.form.contentPlaceholder')" class="full-width" maxlength="500"
              show-word-limit />
          </el-form-item>
        </div>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancel" class="cancel-btn" size="large">
            <el-icon>
              <Close />
            </el-icon>
            {{ $t('common.cancel') }}
          </el-button>
          <el-button type="primary" :loading="savingDevice" @click="submitForm" class="submit-btn" size="large">
            <el-icon>
              <Check />
            </el-icon>
            {{ $t('views.confirm') }}
          </el-button>
        </div>
      </template>
    </el-dialog>

    <DeviceThirdPartyParamsDialog v-model:open="thirdPartyParamsOpen" :configuration="form.thirdPartyParams"
      @confirm="form.thirdPartyParams = $event" />

    <!-- 入库机构选择对话框 -->
    <el-dialog :title="$t('device.selectInputDept')" v-model="showDeptDialog" width="500px" append-to-body
      :close-on-click-modal="false" class="dept-select-dialog" destroy-on-close>
      <div class="dept-select-container">
        <div class="search-section">
          <el-input v-model="deptSearchName" :placeholder="$t('device.selectInputDept')" clearable prefix-icon="Search"
            class="search-input" />
        </div>
        <div class="tree-section">
          <el-tree :data="splitPaneRef?.deptOptions || []" :props="{ label: 'label', children: 'children' }"
            :expand-on-click-node="false" :filter-node-method="filterNode" ref="deptSelectTreeRef" node-key="id"
            highlight-current default-expand-all @node-click="handleDeptSelect" class="dept-tree" />
        </div>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showDeptDialog = false" class="cancel-btn" size="large">
            <el-icon>
              <Close />
            </el-icon>
            {{ $t('common.cancel') }}
          </el-button>
          <el-button type="primary" @click="confirmDeptSelect" class="submit-btn" size="large">
            <el-icon>
              <Check />
            </el-icon>
            {{ $t('views.confirm') }}
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- AI 激活码管理 -->
    <el-dialog :title="$t('device.aiActivationTitle')" v-model="aiActivationOpen" width="520px" append-to-body
      :close-on-click-modal="false">
      <div class="ai-activation-panel" v-if="aiActivationDevice">
        <el-descriptions :column="1" border>
          <el-descriptions-item :label="$t('device.deviceId')">
            {{ aiActivationDevice.deviceId }}
          </el-descriptions-item>
          <el-descriptions-item :label="$t('device.aiActivationExpireTime')">
            {{ aiActivationDevice.aiActivationExpireTime || '-' }}
          </el-descriptions-item>
        </el-descriptions>

        <el-alert v-if="aiActivationCode" :title="$t('device.aiActivationCodeGenerated')" type="success" show-icon
          :closable="false" class="activation-alert" />
        <div v-if="aiActivationCode" class="activation-code-box">
          <span class="activation-code">{{ aiActivationCode }}</span>
          <el-button type="primary" plain size="small" icon="DocumentCopy" v-copyText="aiActivationCode"
            @click="proxy.$modal.msgSuccess($t('common.copySuccess'))">
            {{ $t('device.copyActivationCode') }}
          </el-button>
        </div>
        <p class="activation-tip">{{ $t('device.aiActivationTip') }}</p>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="aiActivationOpen = false">{{ $t('common.cancel') }}</el-button>
          <el-button v-if="isAdmin && aiActivationDevice?.aiActivationExpireTime" type="warning" plain
            :loading="aiActivationLoading" @click="handleClearAiActivationCode">
            {{ $t('device.clearAiActivation') }}
          </el-button>
          <el-button v-if="isAdmin" type="primary" :loading="aiActivationLoading" @click="handleGenerateAiActivationCode">
            {{ aiActivationDevice?.aiSecretIssuedTime ? $t('device.resetAiActivation') :
              $t('device.generateAiActivation') }}
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Device">
import { addDevice, clearDeviceAiActivationCode, delDevice, generateDeviceAiActivationCode, getDevice, listAppVersions, listDevice, updateDevice } from "@/api/health/device";
import SplitPaneLayout from "@/components/SplitPaneLayout";
import DeviceArcSoftLicenseField from "./DeviceArcSoftLicenseField.vue";
import DeviceThirdPartyParamsDialog from "./DeviceThirdPartyParamsDialog.vue";
import i18n from "@/language";
import { booleanDicts } from "@/utils/dict";
import {
  DEFAULT_DEVICE_BUSINESS_SCENE,
  DEVICE_BUSINESS_SCENES,
  normalizeDeviceBusinessScene
} from "@/utils/deviceBusinessScene";
import { checkJsonApi } from "@/api/health/proxy";
import { getForwardPlatformOptions } from "@/api/health/forwardPlatform";
import { switchForwardPlatform } from "@/utils/forwardPlatform";
import useUserStore from '@/store/modules/user';
import { useRoute } from 'vue-router';
import {
  Box,
  Calendar,
  Check,
  CircleCheck,
  Close,
  Cpu,
  Coin,
  Document,
  HomeFilled,
  InfoFilled,
  Key,
  Link,
  OfficeBuilding,
  Setting,
  Switch
} from '@element-plus/icons-vue';

const splitPaneRef = ref(null)

const { proxy } = getCurrentInstance();
const userStore = useUserStore();
const isAdmin = computed(() => userStore.roles.includes('admin'));
const { sys_normal_disable } = proxy.useDict('sys_normal_disable');
const { sys_device_type } = proxy.useDict('sys_device_type');
const { sys_modules } = proxy.useDict('sys_modules');

const businessSceneOptions = computed(() =>
  DEVICE_BUSINESS_SCENES.map(scene => ({ ...scene, label: i18n.global.t(scene.labelKey) }))
);

/**
 * 查找展示选项；未知值不伪装成默认体检，便于管理员发现配置异常。
 * @param {string|null|undefined} value 设备场景编码。
 * @returns {object|undefined} 翻译后的场景选项。
 */
function businessSceneOption(value) {
  return businessSceneOptions.value.find(
    scene => scene.value === normalizeDeviceBusinessScene(value)
  );
}

const deviceList = ref([]);
const open = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const title = ref("");
const aiActivationOpen = ref(false);
const aiActivationLoading = ref(false);
const aiActivationDevice = ref(null);
const aiActivationCode = ref("");

// 版本号下拉选项
const appVersionOptions = ref([]);
const filteredVersionOptions = ref([]);
// 转发平台下拉选项
const forwardPlatformOptions = ref([]);
const forwardPlatformLoading = ref(false);
const forwardPlatformLoadFailed = ref(false);

function loadForwardPlatformOptions() {
  forwardPlatformLoading.value = true;
  forwardPlatformLoadFailed.value = false;
  getForwardPlatformOptions().then(res => {
    forwardPlatformOptions.value = Array.isArray(res.data) ? res.data : [];
  }).catch(() => {
    forwardPlatformOptions.value = [];
    forwardPlatformLoadFailed.value = true;
  }).finally(() => {
    forwardPlatformLoading.value = false;
  });
}

function handleForwardPlatformChange(platformId) {
  form.value = switchForwardPlatform(form.value, platformId);
}

function loadAppVersions() {
  listAppVersions().then(res => {
    appVersionOptions.value = res.data || [];
    filteredVersionOptions.value = appVersionOptions.value;
  });
}

function filterVersions(val) {
  queryParams.value.appVersion = val;
  filteredVersionOptions.value = val
    ? appVersionOptions.value.filter(v => v.toLowerCase().startsWith(val.toLowerCase()))
    : appVersionOptions.value;
}

// 入库机构选择相关
const showDeptDialog = ref(false);
const selectedDeptName = ref("");
const selectedDeptId = ref(null);
const deptSearchName = ref("");

const data = reactive({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 15,
    deviceId: null,
    appVersion: null,
    businessScene: null,
    status: null,
  },
  rules: {
    businessScene: [
      { required: true, message: i18n.global.t('device.businessSceneRequired'), trigger: "change" }
    ],
    deptId: [
      { 
        required: true, 
        validator: (rule, value, callback) => {
          if (!selectedDeptId.value) {
            callback(new Error(i18n.global.t('device.deptIdRequired')));
          } else {
            callback();
          }
        }, 
        trigger: "change" 
      }
    ],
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

const thirdPartyParamsOpen = ref(false);
const arcSoftLicenseId = ref(null);
const arcSoftLicenseFieldRef = ref(null);
const savingDevice = ref(false);

// 测试状态
const testing = ref(false);
const testStatus = ref(false);

function getDeptNameById(deptId) {
  if (deptId == null) {
    return '0';
  }
  return splitPaneRef.value?.getDeptNameById(deptId) || deptId;
}

/** 部门变更处理 */
function handleDeptChange(dept) {
  queryParams.value.deptId = dept.id;
  handleQuery();
}

/** 通过条件过滤节点  */
const filterNode = (value, data) => {
  if (!value) return true;
  return data.label.indexOf(value) !== -1;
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
  testing.value = false;
  testStatus.value = false;
  thirdPartyParamsOpen.value = false;
  arcSoftLicenseId.value = null;
  form.value = {
    id: null,
    deviceId: null,
    status: 0,
    remark: null,
    deptId: null,
    userId: null,
    deviceType: 0,
    businessScene: DEFAULT_DEVICE_BUSINESS_SCENE,
    thirdPartyParams: null,
    deviceFactoryName: null,
    deviceModelName: null,
    forwardFlag: 0,
    forwardAiFlag: 0,
    forwardUrl: null,
    forwardPlatformId: null,
    enabledModules: ["1", "2", "3"],
    createTime: null,
    updateTime: null
  };
  selectedDeptName.value = "";
  selectedDeptId.value = null;
  proxy.resetForm("deviceRef");
  // 手动触发表单验证，确保清除所有错误提示
  nextTick(() => {
    const deviceRef = proxy.$refs["deviceRef"]
    if(deviceRef) {
      deviceRef.clearValidate()
    }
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

// 多选框选中数据
function handleSelectionChange(selection) {
  ids.value = selection.map(item => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
}

/** 新增按钮操作 */
function handleAdd() {
  reset();
  loadForwardPlatformOptions();
  open.value = true;
  title.value = i18n.global.t('device.addDevice');
}

/** 修改按钮操作 */
function handleUpdate(row) {
  reset();
  loadForwardPlatformOptions();
  const _id = row.id || ids.value
  getDevice(_id).then(response => {
    form.value = { ...response.data, forwardAiFlag: response.data.forwardAiFlag ?? 0 };
    form.value.businessScene = normalizeDeviceBusinessScene(form.value.businessScene);
    // 设置选中的部门名称
    if (form.value.deptId) {
      const deptNode = splitPaneRef.value?.findNodeById(splitPaneRef.value.deptOptions, form.value.deptId);
      if (deptNode) {
        selectedDeptName.value = deptNode.label;
        selectedDeptId.value = deptNode.id;
      }
    }
    open.value = true;
    title.value = i18n.global.t('device.editDevice');
    // 手动触发表单验证，确保验证状态正确
    nextTick(() => {
      proxy.$refs["deviceRef"].validateField('deptId');
    });
  });
}

/** 提交按钮 */
function submitForm() {
  if (savingDevice.value) return;
  proxy.$refs["deviceRef"].validate(async valid => {
    if (!valid || savingDevice.value) return;
    savingDevice.value = true;
    try {
      if (form.value.forwardFlag === 1 && !form.value.forwardPlatformId && !form.value.forwardUrl) {
        proxy.$modal.msgError(i18n.global.t('device.forwardUrlRequired'));
        return;
      }
      if (arcSoftLicenseId.value != null && !await arcSoftLicenseFieldRef.value?.confirmBinding()) return;
      if (form.value.id != null) {
        await updateDevice(form.value, arcSoftLicenseId.value);
        proxy.$modal.msgSuccess(i18n.global.t('device.editSuccess'));
      } else {
        const response = await addDevice(form.value, arcSoftLicenseId.value);
        proxy.$modal.msgSuccess(i18n.global.t('device.addSuccess'));
        if (isAdmin.value && response.data?.aiActivationCode) showAiActivationResult(response.data);
      }
      open.value = false;
      getList();
    } catch {
      // 表单及请求工具负责展示错误，保留编辑内容供重试。
    } finally {
      savingDevice.value = false;
    }
  });
}


function showAiActivationResult(device) {
  if (!isAdmin.value) {
    return;
  }
  aiActivationDevice.value = device;
  aiActivationCode.value = device.aiActivationCode || "";
  aiActivationOpen.value = true;
}

function handleAiActivation(row) {
  if (!isAdmin.value) {
    return;
  }
  aiActivationDevice.value = { ...row };
  aiActivationCode.value = "";
  aiActivationOpen.value = true;
}

function handleGenerateAiActivationCode() {
  if (!isAdmin.value) {
    return;
  }
  if (!aiActivationDevice.value?.id) {
    return;
  }
  const generate = () => {
    aiActivationLoading.value = true;
    generateDeviceAiActivationCode(aiActivationDevice.value.id).then(response => {
      aiActivationLoading.value = false;
      aiActivationDevice.value = response.data;
      aiActivationCode.value = response.data?.aiActivationCode || "";
      proxy.$modal.msgSuccess(i18n.global.t('device.aiActivationGeneratedSuccess'));
      getList();
    }).catch(() => {
      aiActivationLoading.value = false;
    });
  };
  if (aiActivationDevice.value.aiSecretIssuedTime) {
    proxy.$modal.confirm(i18n.global.t('device.resetAiActivationConfirm')).then(generate).catch(() => {});
  } else {
    generate();
  }
}

function handleClearAiActivationCode() {
  if (!isAdmin.value || !aiActivationDevice.value?.id) {
    return;
  }
  proxy.$modal.confirm(i18n.global.t('device.clearAiActivationConfirm')).then(() => {
    aiActivationLoading.value = true;
    clearDeviceAiActivationCode(aiActivationDevice.value.id).then(response => {
      aiActivationLoading.value = false;
      aiActivationDevice.value = response.data;
      aiActivationCode.value = "";
      proxy.$modal.msgSuccess(i18n.global.t('device.clearAiActivationSuccess'));
      getList();
    }).catch(() => {
      aiActivationLoading.value = false;
    });
  }).catch(() => {});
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

/** 部门选择节点单击事件 */
function handleDeptSelect(data) {
  selectedDeptId.value = data.id;
  selectedDeptName.value = data.label;
  // 手动触发表单验证，清除错误提示
  nextTick(() => {
    proxy.$refs["deviceRef"].validateField('deptId');
  });
};

/** 确认部门选择 */
function confirmDeptSelect() {
  if (selectedDeptId.value) {
    form.value.deptId = selectedDeptId.value;
    showDeptDialog.value = false;
    // 手动触发表单验证，清除错误提示
    nextTick(() => {
      proxy.$refs["deviceRef"].validateField('deptId');
    });
  } else {
    proxy.$modal.msgError(i18n.global.t('device.pleaseSelectDept'));
  }
};

/** 根据名称筛选部门选择树 */
watch(deptSearchName, val => {
  proxy.$refs["deptSelectTreeRef"].filter(val);
});

// 监听部门选择变化，自动触发表单验证
watch(selectedDeptId, (newVal) => {
  if (open.value && proxy.$refs["deviceRef"]) {
    nextTick(() => {
      proxy.$refs["deviceRef"].validateField('deptId');
    });
  }
});

/** 测试转发URL */
function testForwardUrl() {
  if (!form.value.forwardUrl) {
    proxy.$modal.msgError(i18n.global.t('device.forwardUrlRequired'));
    return;
  }
  
  testing.value = true;
  checkJsonApi(form.value.forwardUrl).then(result => {
    testing.value = false;
    if (result.ok) {
      testStatus.value = true;
      proxy.$modal.msgSuccess(i18n.global.t('device.testSuccess'));
    } else {
      testStatus.value = false;
      proxy.$modal.msgError(i18n.global.t('device.testFailedError', { error: result.error }));
    }
  }).catch(() => {
    testing.value = false;
    testStatus.value = false;
    proxy.$modal.msgError(i18n.global.t('device.testFailed'));
  });
}

const route = useRoute();

const handleRouteQuery = () => {
  if (route.query.deviceId) {
    queryParams.value.deviceId = route.query.deviceId;
    queryParams.value.status = null;
    queryParams.value.deptId = null; 
    getList();
  } else {
    getList();
  }
};

onMounted(() => {
  handleRouteQuery();
  loadAppVersions();
});

// Watch for route changes to handle navigation between different device IDs
watch(() => route.query.deviceId, () => {
  if (route.path === '/devices/device') {
    handleRouteQuery();
  }
});

// 模块全选相关
const allModulesSelected = computed({
  get() {
    if (!sys_modules.value || sys_modules.value.length === 0) return false;
    return form.value.enabledModules?.length === sys_modules.value.length;
  },
  set() {}
});

const isIndeterminate = computed(() => {
  const len = form.value.enabledModules?.length || 0;
  return len > 0 && len < (sys_modules.value?.length || 0);
});

function handleSelectAllModules(val) {
  if (val) {
    form.value.enabledModules = sys_modules.value.map(item => item.value);
  } else {
    form.value.enabledModules = [];
  }
}
</script>

<style lang="scss" scoped>
// 设备对话框样式
:deep(.device-dialog) {
  .el-dialog {
    border-radius: 16px;
    overflow: hidden;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
  }

  .el-dialog__header {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    padding: 0;
    position: relative;
    height: 80px;
    display: flex;
    align-items: center;
    justify-content: center;

    .el-dialog__title {
      color: white;
      font-weight: 600;
      font-size: 20px;
      margin: 0;
    }

    .el-dialog__headerbtn {
      position: absolute;
      right: 20px;
      top: 50%;
      transform: translateY(-50%);

      .el-dialog__close {
        color: white;
        font-size: 20px;
        transition: all 0.3s ease;

        &:hover {
          color: #f0f0f0;
          transform: scale(1.1);
        }
      }
    }
  }

  .el-dialog__body {
    padding: 0;
    background: #f8fafc;
    max-height: 70vh;
    overflow-y: auto;
  }

  .el-dialog__footer {
    background: #ffffff;
    border-top: 1px solid #e9ecef;
    padding: 20px 30px;
    border-radius: 0 0 16px 16px;
  }
}


.device-form {
  padding: 0 15px;

  .scene-field {
    position: relative;
    width: 100%;
  }

  .scene-options-trigger {
    position: absolute;
    z-index: 1;
    inset-block-start: 0;
    inset-inline-end: 8px;
    transform: translateY(-55%);
    display: grid;
    place-items: center;
    width: 24px;
    height: 22px;
    padding: 0;
    border: 0;
    border-radius: 4px;
    background: var(--el-bg-color);
    color: var(--el-text-color-secondary);
    font-size: 14px;
    cursor: pointer;

    &:hover,
    &:focus-visible {
      color: var(--el-color-primary);
    }

    &:focus-visible {
      outline: 1px solid var(--el-color-primary);
      outline-offset: 1px;
    }
  }

  .business-scene-hint {
    margin-top: 6px;
    color: var(--el-text-color-secondary);
    font-size: 12px;
    line-height: 1.5;
  }

  .form-section {
    background: white;
    border-radius: 12px;
    padding: 10px;
    margin-bottom: 20px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
    border: 1px solid #f0f0f0;
    transition: all 0.3s ease;


    .section-title {
      display: flex;
      align-items: center;
      margin-bottom: 20px;
      padding-bottom: 12px;
      border-bottom: 2px solid #f0f0f0;
      font-weight: 600;
      font-size: 16px;
      color: #2c3e50;

      .section-action {
        margin-inline-start: auto;
      }

      > .el-icon {
        margin-right: 8px;
        color: #667eea;
        font-size: 18px;
      }
    }
  }

  .form-item {
    margin-bottom: 20px;

    .el-form-item__label {
      font-weight: 500;
      color: #2c3e50;
      font-size: 14px;
      line-height: 1.5;
    }

    .el-form-item__content {
      .full-width {
        width: 100%;
      }

      .dept-input {
        .el-input__wrapper {
          cursor: pointer;
          transition: all 0.3s ease;
          border-radius: 8px;

          &:hover {
            box-shadow: 0 0 0 2px rgba(102, 126, 234, 0.2);
            border-color: #667eea;
          }
        }
      }

      .el-input__wrapper,
      .el-select .el-input__wrapper {
        border-radius: 8px;
        border: 1px solid #e1e5e9;
        transition: all 0.3s ease;
        background: #fafbfc;

        &:hover {
          border-color: #c0c4cc;
          background: white;
        }

        &.is-focus {
          border-color: #667eea;
          box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
          background: white;
        }

        .el-input__prefix {
          color: #667eea;
          font-size: 16px;
        }
      }

      .el-textarea__inner {
        border-radius: 8px;
        border: 1px solid #e1e5e9;
        transition: all 0.3s ease;
        background: #fafbfc;
        padding: 12px;

        &:hover {
          border-color: #c0c4cc;
          background: white;
        }

        &:focus {
          border-color: #667eea;
          box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
          background: white;
        }
      }

      .el-date-editor {
        width: 100%;

        .el-input__wrapper {
          border-radius: 8px;
        }
      }

      .el-select {
        .el-input__wrapper {
          .el-input__prefix {
            color: #667eea;
            font-size: 16px;
          }
        }
      }
    }
  }

  .full-width {
    .el-form-item__content {
      width: 100%;
    }
  }

  // 模块选择器 - 简洁按钮组样式
  :deep(.modules-button-group) {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;

    .el-checkbox-button {
      margin-left: 0;

      .el-checkbox-button__inner {
        border-radius: 4px;
        border: 1px solid #dcdfe6;
        padding: 8px 15px;
      }

      &.is-checked .el-checkbox-button__inner {
        color: var(--el-color-primary-dark-2);
        background-color: var(--el-color-primary-light-9);
        border-color: var(--el-color-primary-light-5);
        box-shadow: none;
      }
    }
  }
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 16px;

  .cancel-btn {
    padding: 12px 24px;
    border-radius: 8px;
    font-weight: 500;
    transition: all 0.3s ease;
    border: 1px solid #e1e5e9;
    background: white;
    color: #606266;

    &:hover {
      background-color: #f5f7fa;
      border-color: #c0c4cc;
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }

    .el-icon {
      margin-right: 6px;
    }
  }

  .submit-btn {
    padding: 12px 28px;
    border-radius: 8px;
    font-weight: 500;
    border: none;
    color: white;
    transition: all 0.3s ease;

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4);
    }

    &:active {
      transform: translateY(0);
    }

    .el-icon {
      margin-right: 6px;
    }
  }
}

// 滚动条样式
:deep(.el-dialog__body) {
  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-track {
    background: #f1f1f1;
    border-radius: 3px;
  }

  &::-webkit-scrollbar-thumb {
    background: #c1c1c1;
    border-radius: 3px;

    &:hover {
      background: #a8a8a8;
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  :deep(.device-dialog) {
    width: 95% !important;
    margin: 20px auto;

    .el-dialog__body {
      padding: 0;
    }
  }

  .device-form {
    padding: 20px;

    .form-section {
      padding: 16px;

      .section-title {
        font-size: 14px;
      }
    }

    .el-row {
      .el-col {
        width: 100% !important;
      }
    }
  }

  .dialog-footer {
    flex-direction: column;

    .cancel-btn,
    .submit-btn {
      width: 100%;
    }
  }
}

// 动画效果
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.form-section {
  animation: fadeInUp 0.6s ease-out;

  &:nth-child(1) {
    animation-delay: 0.1s;
  }

  &:nth-child(2) {
    animation-delay: 0.2s;
  }

  &:nth-child(3) {
    animation-delay: 0.3s;
  }
}

// 部门选择对话框样式
:deep(.dept-select-dialog) {
  .el-dialog {
    border-radius: 16px;
    overflow: hidden;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
  }

  .el-dialog__header {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    padding: 20px 24px;
    border-radius: 16px 16px 0 0;

    .el-dialog__title {
      color: white;
      font-weight: 600;
      font-size: 18px;
    }

    .el-dialog__headerbtn {
      .el-dialog__close {
        color: white;
        font-size: 18px;
        transition: all 0.3s ease;

        &:hover {
          color: #f0f0f0;
          transform: scale(1.1);
        }
      }
    }
  }

  .el-dialog__body {
    padding: 24px;
    background: #f8fafc;
  }

  .el-dialog__footer {
    background: #ffffff;
    border-top: 1px solid #e9ecef;
    padding: 20px 24px;
    border-radius: 0 0 16px 16px;
  }
}

.dept-select-container {
  .search-section {
    margin-bottom: 20px;

    .search-input {
      .el-input__wrapper {
        border-radius: 8px;
        border: 1px solid #e1e5e9;
        transition: all 0.3s ease;
        background: #fafbfc;

        &:hover {
          border-color: #c0c4cc;
          background: white;
        }

        &.is-focus {
          border-color: #667eea;
          box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
          background: white;
        }
      }
    }
  }

  .tree-section {
    .dept-tree {
      max-height: 300px;
      overflow-y: auto;
      border: 1px solid #e1e5e9;
      border-radius: 8px;
      padding: 16px;
      background: white;

      &::-webkit-scrollbar {
        width: 6px;
      }

      &::-webkit-scrollbar-track {
        background: #f1f1f1;
        border-radius: 3px;
      }

      &::-webkit-scrollbar-thumb {
        background: #c1c1c1;
        border-radius: 3px;

        &:hover {
          background: #a8a8a8;
        }
      }

      :deep(.el-tree-node) {
        .el-tree-node__content {
          border-radius: 6px;
          margin: 2px 0;
          transition: all 0.3s ease;

          &:hover {
            background-color: #f5f7fa;
          }

          &.is-current {
            background-color: #e6f7ff;
            color: #667eea;
            font-weight: 500;
          }
        }

        .el-tree-node__expand-icon {
          color: #667eea;
          font-size: 16px;
        }
      }
    }
  }
}

.forward-protocol-hint {
  margin-top: 6px;
  color: var(--el-text-color-secondary);
  font-size: 12px;
  line-height: 1.5;
}

.ai-activation-panel {
  .activation-alert {
    margin-top: 16px;
  }

  .activation-code-box {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-top: 12px;
    padding: 14px 16px;
    border: 1px dashed var(--el-color-primary);
    border-radius: 8px;
    background: #f5f9ff;
  }

  .activation-code {
    font-size: 22px;
    font-weight: 700;
    letter-spacing: 2px;
    color: #1f2d3d;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  }

  .activation-tip {
    margin: 14px 0 0;
    color: #606266;
    line-height: 1.6;
  }
}
</style>

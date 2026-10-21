<template>
  <main v-loading="loading" class="pre-shift-h5">
    <header class="page-header">
      <el-button circle :aria-label="$t('sys.back')" @click="goBack">
        <el-icon><ArrowLeft /></el-icon>
      </el-button>
      <h1>{{ $t('route.preShift') }}</h1>
    </header>

    <el-result v-if="loadError" icon="error" :title="$t('preShift.loadError')">
      <template #extra>
        <el-button type="primary" @click="loadRecords">{{
          $t('preShift.retry')
        }}</el-button>
      </template>
    </el-result>
    <el-skeleton v-else-if="loading" :rows="10" animated />
    <template v-else-if="selectedRecord">
      <section class="record-picker">
        <div class="record-heading">
          <label for="pre-shift-record">{{
            $t('preShift.selectRecord')
          }}</label>
          <el-tag :type="isLatest ? 'primary' : 'info'" size="small">
            {{
              $t(isLatest ? 'preShift.latestRecord' : 'preShift.historyRecord')
            }}
          </el-tag>
        </div>
        <el-select
          id="pre-shift-record"
          v-model="selectedKey"
          :aria-label="$t('preShift.selectRecord')"
        >
          <el-option
            v-for="item in recordOptions"
            :key="item.key"
            :label="item.record.measuredAt || '—'"
            :value="item.key"
          />
        </el-select>
        <p>
          {{ $t('preShift.h5HistoryHint', { count: recordOptions.length }) }}
        </p>
      </section>

      <PreShiftResultCard :record="selectedRecord" />
      <PreShiftTrend :records="records" />
      <AiSuggestionCard
        v-if="selectedRecord.aiSuggestion?.trim()"
        :evaluation="selectedRecord.aiSuggestion"
        :suggestions="[]"
        :allow-images="false"
      />
      <el-card v-else shadow="never" class="empty-ai">
        <h2>{{ $t('common.aiSuggestion') }}</h2>
        <p>{{ $t('preShift.noAi') }}</p>
      </el-card>
    </template>
    <el-empty v-else :description="$t('preShift.h5NoData')" />
  </main>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft } from '@element-plus/icons-vue'
import { getRecentCheckupListByCheckType } from '@/api/health/h5'
import PreShiftResultCard from '@/components/HealthDetail/PreShiftResultCard.vue'
import PreShiftTrend from '@/components/HealthDetail/PreShiftTrend.vue'
import AiSuggestionCard from '@/components/HealthDetail/AiSuggestionCard.vue'
import { CHECK_TYPE } from '@/constants/check_type_constants'
import { sortPreShiftRecords } from '@/utils/preShift'

const router = useRouter()
const route = useRoute()
const records = ref([])
const selectedKey = ref('')
const loading = ref(true)
const loadError = ref(false)
let requestVersion = 0

// 以整轮记录作为切换单位，数值和 AI 建议始终来自同一轮，不能拼接不同日期的指标。
const recordOptions = computed(() =>
  [...records.value].reverse().map((record, index) => ({
    key: String(
      record.recordId ?? record.checkupId ?? `${record.measuredAt}-${index}`,
    ),
    record,
  })),
)
const selectedRecord = computed(
  () =>
    recordOptions.value.find((item) => item.key === selectedKey.value)
      ?.record || null,
)
const isLatest = computed(
  () => selectedKey.value === recordOptions.value[0]?.key,
)

/** 只调用已验证 H5 身份的查询接口，档案归属由服务端从 H5 Token 中确定。 */
async function loadRecords() {
  const version = ++requestVersion
  loading.value = true
  loadError.value = false
  records.value = []
  selectedKey.value = ''
  try {
    const response = await getRecentCheckupListByCheckType(CHECK_TYPE.PRE_SHIFT)
    if (version !== requestVersion) return
    records.value = sortPreShiftRecords(response.data)
    selectedKey.value = recordOptions.value[0]?.key || ''
  } catch {
    if (version === requestVersion) loadError.value = true
  } finally {
    if (version === requestVersion) loading.value = false
  }
}

/** 保留现有 H5 导航参数，返回已验证的个人检测首页。 */
function goBack() {
  router.push({ path: '/h5/me', query: { ...route.query } })
}

onMounted(loadRecords)
onBeforeUnmount(() => {
  requestVersion++
})
</script>

<style scoped lang="scss">
.pre-shift-h5 {
  box-sizing: border-box;
  min-height: 100vh;
  padding: 16px 14px 28px;
  background: #f5f7fa;
}

.page-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 18px;

  h1 {
    margin: 0;
    color: #1e293b;
    font-size: 20px;
  }
}

.record-picker {
  padding: 16px;
  margin-bottom: 18px;
  border: 1px solid #f1f5f9;
  border-radius: 14px;
  background: #fff;

  .el-select {
    width: 100%;
  }
  p {
    margin: 10px 0 0;
    color: #94a3b8;
    font-size: 12px;
    line-height: 1.6;
  }
}

.record-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
  color: #475569;
  font-size: 14px;
}

.empty-ai {
  border-color: #f1f5f9;
  border-radius: 16px;

  h2 {
    margin: 0;
    font-size: 16px;
    color: #1e293b;
  }
  p {
    margin-bottom: 0;
    font-size: 14px;
    line-height: 1.6;
    color: #94a3b8;
  }
}

// 仅对岗检 H5 的容器做紧凑适配，桌面详情与其他设备组件保持各自布局。
@media (max-width: 640px) {
  .pre-shift-h5 {
    :deep(.result-overview) {
      padding: 16px;
      gap: 12px;
    }
    :deep(.overview-copy h2) {
      font-size: 17px;
    }
    :deep(.overview-copy p) {
      font-size: 12px;
    }
    :deep(.project-grid) {
      gap: 12px;
    }
    :deep(.project-card .el-card__header),
    :deep(.project-card .el-card__body) {
      padding: 14px;
    }
    :deep(.metric-list) {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(80px, 1fr));
      gap: 12px;
    }
    :deep(.metric) {
      border: 0;
      padding-bottom: 0;
      min-width: 0;
    }
    :deep(.metric-top) {
      gap: 5px;
    }
    :deep(.metric-reading strong) {
      font-size: 26px;
    }
    :deep(.metric-reference) {
      font-size: 11px;
    }
    :deep(.alcohol-levels) {
      margin-top: 12px;
      padding-top: 10px;
    }
    :deep(.project-switch .el-radio-group) {
      display: grid;
      align-items: stretch;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      width: 100%;
    }
    :deep(.project-switch .el-radio-button) {
      display: flex;
      min-width: 0;
    }
    :deep(.project-switch .el-radio-button__inner) {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      padding: 8px 4px;
      white-space: normal;
      overflow-wrap: anywhere;
      line-height: 1.4;
    }
    :deep(.trend-card-premium .card-header) {
      flex-wrap: wrap;
      gap: 12px;
    }
    :deep(.trend-card-premium .el-card__body) {
      padding: 10px;
    }
    :deep(.el-tag) {
      white-space: normal;
      height: auto;
      min-height: 20px;
      line-height: 1.4;
    }
  }
}
</style>

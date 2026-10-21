<template>
  <div v-loading="loading" class="pre-shift-detail">
    <el-result v-if="loadError" icon="error" :title="$t('preShift.loadError')">
      <template #extra>
        <el-button type="primary" @click="loadData">{{
          $t('preShift.retry')
        }}</el-button>
      </template>
    </el-result>
    <el-skeleton
      v-else-if="loading"
      :rows="12"
      animated
      class="detail-skeleton"
    />
    <BaseLayout
      v-else-if="record"
      :check-time="record.measuredAt || '—'"
      :user-info="userInfo"
    >
      <el-alert
        v-if="profileError"
        :title="$t('preShift.profileError')"
        type="warning"
        :closable="false"
        class="secondary-error"
      />
      <PreShiftResultCard :record="record" />
      <el-alert
        v-if="historyError"
        :title="$t('preShift.historyError')"
        type="warning"
        :closable="false"
        class="secondary-error"
      >
        <el-button size="small" text type="primary" @click="loadData">{{
          $t('preShift.retry')
        }}</el-button>
      </el-alert>
      <PreShiftTrend v-else-if="records.length" :records="records" />
      <el-card v-else shadow="never" class="empty-history">
        <el-empty :image-size="64" :description="$t('preShift.noHistory')" />
      </el-card>
      <AiSuggestionCard
        v-if="record.aiSuggestion?.trim()"
        :evaluation="record.aiSuggestion"
        :suggestions="[]"
        :allow-images="false"
      />
      <el-card v-else shadow="never" class="empty-ai">
        <div class="empty-ai-title">{{ $t('common.aiSuggestion') }}</div>
        <p>{{ $t('preShift.noAi') }}</p>
      </el-card>
    </BaseLayout>
    <el-empty v-else :description="$t('preShift.noData')" />
  </div>
</template>

<script setup name="MedicalPreShiftDetail">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { getArchiveById } from '@/api/health/archive'
import {
  getPreShiftByCheckupId,
  getPreShiftRecentList,
} from '@/api/health/preShift'
import BaseLayout from '@/components/HealthDetail/BaseLayout.vue'
import PreShiftResultCard from '@/components/HealthDetail/PreShiftResultCard.vue'
import PreShiftTrend from '@/components/HealthDetail/PreShiftTrend.vue'
import AiSuggestionCard from '@/components/HealthDetail/AiSuggestionCard.vue'
import { useHealthContext } from '@/composables/useHealthContext'
import { CHECK_TYPE } from '@/constants/check_type_constants'
import i18n from '@/language'
import { buildPreShiftResults, sortPreShiftRecords } from '@/utils/preShift'

const route = useRoute()
// 详情实例由 AppMain 按路径缓存，只处理本实例的记录，不能接收其他页面中的同名 id。
const detailPath = route.path
const record = ref(null)
const records = ref([])
const userInfo = ref({})
const loading = ref(false)
const loadError = ref(false)
const profileError = ref(false)
const historyError = ref(false)
let requestVersion = 0

useHealthContext(
  computed(() => {
    if (!userInfo.value.id || !record.value) return null
    const metrics = buildPreShiftResults(record.value)
      .groups.flatMap((group) => group.metrics)
      .filter((metric) => !['missing', 'invalid'].includes(metric.status))
    if (!metrics.length) return null
    return {
      type: CHECK_TYPE.PRE_SHIFT,
      typeName: i18n.global.t('route.preShift'),
      residentId: userInfo.value.id,
      residentName: userInfo.value.name,
      checkTime: record.value.measuredAt,
      data: metrics.map((metric) => ({
        name: i18n.global.t(metric.label),
        value: metric.value,
        unit: metric.unit,
      })),
    }
  }),
)

/** 分离详情与辅助数据失败，档案或历史不可用时仍保留本轮实际结果。 */
async function loadData() {
  const version = ++requestVersion
  const checkupId = route.path === detailPath ? route.params.id : undefined
  if (!/^[1-9]\d*$/.test(String(checkupId ?? ''))) {
    loading.value = false
    return
  }
  loading.value = true
  loadError.value = false
  profileError.value = false
  historyError.value = false
  record.value = null
  records.value = []
  userInfo.value = {}
  try {
    const response = await getPreShiftByCheckupId(checkupId)
    if (version !== requestVersion) return
    record.value = response.data || null
    if (!record.value) return
    // 档案归属只取详情响应，地址栏的 ARCHIVE 参数不能改变本条记录的人员归属。
    const archiveId = record.value.archiveId
    if (!/^[1-9]\d*$/.test(String(archiveId ?? ''))) {
      profileError.value = true
      historyError.value = true
      return
    }
    const results = await Promise.allSettled([
      getArchiveById(archiveId),
      getPreShiftRecentList(archiveId),
    ])
    if (version !== requestVersion) return
    if (results[0].status === 'fulfilled' && results[0].value.data)
      userInfo.value = results[0].value.data
    else profileError.value = true
    if (results[1].status === 'fulfilled')
      records.value = sortPreShiftRecords(results[1].value.rows)
    else historyError.value = true
  } catch {
    if (version === requestVersion) loadError.value = true
  } finally {
    if (version === requestVersion) loading.value = false
  }
}

watch(
  () => (route.path === detailPath ? route.params.id : undefined),
  loadData,
  {
    immediate: true,
  },
)
onBeforeUnmount(() => {
  requestVersion++
})
</script>

<style scoped>
.pre-shift-detail {
  min-height: 400px;
  background: #f5f7fa;
}

.detail-skeleton {
  padding: 32px;
}

.secondary-error {
  margin-bottom: 20px;
}

.empty-history,
.empty-ai {
  margin-bottom: 24px;
  border-color: #f1f5f9;
  border-radius: 16px;
}

.empty-ai-title {
  font-weight: 700;
  color: #1e293b;
}

.empty-ai p {
  font-size: 14px;
  color: #94a3b8;
  margin-bottom: 0;
}
</style>

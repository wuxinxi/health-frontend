<template>
  <div v-loading="loading" class="alcohol-detail">
    <el-result v-if="loadError" icon="error" :title="$t('views.alcohol.loadError')">
      <template #extra><el-button @click="loadData">{{ $t('views.alcohol.retry') }}</el-button></template>
    </el-result>
    <BaseLayout v-else :check-time="record?.measuredAt || ''" :user-info="userInfo">
      <template v-if="record">
        <AlcoholResultCard :record="record" />
        <AlcoholReference />
        <el-alert v-if="historyError" :title="$t('views.alcohol.historyError')" type="warning" :closable="false" />
        <TrendCard v-else-if="records.length" :chart-data="chartData" />
        <AiSuggestionCard v-if="record.aiSuggestion" :evaluation="record.aiSuggestion" :suggestions="[]" />
      </template>
      <el-empty v-else-if="!loading" :description="$t('views.alcohol.noData')" />
    </BaseLayout>
  </div>
</template>

<script setup name="MedicalAlcoholDetail">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { getArchiveById } from '@/api/health/archive'
import { getAlcoholByCheckupId, getAlcoholRecentList } from '@/api/health/alcohol'
import BaseLayout from '@/components/HealthDetail/BaseLayout.vue'
import AlcoholResultCard from '@/components/HealthDetail/AlcoholResultCard.vue'
import AlcoholReference from '@/components/HealthDetail/AlcoholReference.vue'
import AiSuggestionCard from '@/components/HealthDetail/AiSuggestionCard.vue'
import TrendCard from '@/components/HealthDetail/TrendCard.vue'
import { useHealthContext } from '@/composables/useHealthContext'
import { CHECK_TYPE } from '@/constants/check_type_constants'
import i18n from '@/language'
import { ALCOHOL_UNIT, buildAlcoholChart, parseAlcoholValue, sortAlcoholRecords } from '@/utils/alcohol'

const route = useRoute()
// AppMain 按 route.path 缓存详情实例，每个实例只处理自己的检测记录。
const detailPath = route.path
const record = ref(null)
const records = ref([])
const userInfo = ref({})
const loading = ref(false)
const loadError = ref(false)
const historyError = ref(false)
let requestVersion = 0
const chartData = computed(() => buildAlcoholChart(records.value, i18n.global.t('views.alcohol.value')))

useHealthContext(computed(() => {
  if (!userInfo.value.id || parseAlcoholValue(record.value?.value) === null) return null
  return {
    type: CHECK_TYPE.ALCOHOL,
    typeName: i18n.global.t('route.alcohol'),
    residentId: userInfo.value.id,
    residentName: userInfo.value.name,
    checkTime: record.value.measuredAt,
    data: [{ name: i18n.global.t('views.alcohol.value'), value: record.value.value, unit: ALCOHOL_UNIT }],
  }
}))

async function loadData() {
  const version = ++requestVersion
  const checkupId = route.path === detailPath ? route.params.id : undefined
  if (!/^\d+$/.test(String(checkupId ?? ''))) {
    loading.value = false
    return
  }
  loading.value = true
  loadError.value = false
  historyError.value = false
  record.value = null
  records.value = []
  userInfo.value = {}
  try {
    const response = await getAlcoholByCheckupId(checkupId)
    if (version !== requestVersion) return
    record.value = response.data || null
    if (!record.value) return
    // 档案归属取自本条记录，避免地址栏中的档案参数与检测详情不一致。
    const archiveId = record.value.archiveId
    const results = await Promise.allSettled([getArchiveById(archiveId), getAlcoholRecentList(archiveId)])
    if (version !== requestVersion) return
    if (results[0].status === 'fulfilled') userInfo.value = results[0].value.data || {}
    if (results[1].status === 'fulfilled') records.value = sortAlcoholRecords(results[1].value.rows)
    else historyError.value = true
  } catch {
    if (version === requestVersion) loadError.value = true
  } finally {
    if (version === requestVersion) loading.value = false
  }
}

watch(() => route.path === detailPath ? route.params.id : undefined, loadData, { immediate: true })
onBeforeUnmount(() => { requestVersion++ })
</script>

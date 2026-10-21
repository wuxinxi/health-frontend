<template>
  <div v-loading="loading" class="alcohol-page">
    <el-result v-if="loadError" icon="error" :title="$t('views.alcohol.loadError')">
      <template #extra><el-button @click="loadRecords">{{ $t('views.alcohol.retry') }}</el-button></template>
    </el-result>
    <template v-else-if="records.length">
      <AlcoholResultCard :record="latest" />
      <AlcoholReference />
      <TrendCard :chart-data="chartData" :switchable="false" />
      <H5RecordTable :records="recentFirst" :headers="headers">
        <template #cell-value="{ record }">
          <span>{{ formatAlcoholValue(record.value) }} {{ ALCOHOL_UNIT }}</span>
        </template>
        <template #cell-level="{ record }">
          <el-tag :type="alcoholLevelTypes[getAlcoholLevel(record.value)]" size="small">
            {{ $t(`views.alcohol.levels.${getAlcoholLevel(record.value)}`) }}
          </el-tag>
        </template>
      </H5RecordTable>
    </template>
    <el-empty v-else-if="!loading" :description="$t('views.alcohol.noData')" />
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { getRecentCheckupListByCheckType } from '@/api/health/h5'
import AlcoholResultCard from '@/components/HealthDetail/AlcoholResultCard.vue'
import AlcoholReference from '@/components/HealthDetail/AlcoholReference.vue'
import H5RecordTable from '@/components/HealthDetail/H5RecordTable.vue'
import TrendCard from '@/components/HealthDetail/TrendCard.vue'
import { CHECK_TYPE } from '@/constants/check_type_constants'
import i18n from '@/language'
import { ALCOHOL_UNIT, alcoholLevelTypes, buildAlcoholChart, formatAlcoholValue, getAlcoholLevel, sortAlcoholRecords } from '@/utils/alcohol'

const records = ref([])
const loading = ref(false)
const loadError = ref(false)
const latest = computed(() => records.value[records.value.length - 1] || {})
const recentFirst = computed(() => [...records.value].reverse())
const chartData = computed(() => buildAlcoholChart(records.value, i18n.global.t('views.alcohol.value')))
const headers = computed(() => [
  { key: 'value', label: i18n.global.t('views.alcohol.value') },
  { key: 'level', label: i18n.global.t('views.alcohol.referenceTitle') },
  { key: 'measuredAt', label: i18n.global.t('common.checkupTime') },
])

async function loadRecords() {
  loading.value = true
  loadError.value = false
  try {
    const response = await getRecentCheckupListByCheckType(CHECK_TYPE.ALCOHOL)
    records.value = sortAlcoholRecords(response.data)
  } catch {
    loadError.value = true
  } finally {
    loading.value = false
  }
}

onMounted(loadRecords)
</script>

<style scoped>
.alcohol-page { padding: 15px; min-height: 100vh; background: #f5f7fa; }
.alcohol-page :deep(.body-cell) { padding: 8px 3px; min-width: 0; overflow-wrap: anywhere; }
.alcohol-page :deep(.el-tag) { max-width: 100%; white-space: normal; height: auto; min-height: 24px; }
</style>

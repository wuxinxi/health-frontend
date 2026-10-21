<template>
  <HistoryDetailViewer v-if="userDefault" :description-items="descriptionItems" :latest-data="latestData"
    :ai-suggestion="latestData.aiSuggestion || ''" :chart-data="chartData" chart-type="line" />
  <ReportElement v-else :title="$t('route.alcohol')" :description-items="descriptionItems"
    :latest-data="latestData" :chart-data="chartData" chart-type="line">
    <AlcoholReference />
  </ReportElement>
</template>

<script setup>
import { computed } from 'vue'
import HistoryDetailViewer from '@/components/HealthDetail/HistoryDetailViewer.vue'
import AlcoholReference from '@/components/HealthDetail/AlcoholReference.vue'
import ReportElement from '@/views/health/report2/components/ReportElement.vue'
import { CHECK_TYPE } from '@/constants/check_type_constants'
import i18n from '@/language'
import { ALCOHOL_UNIT, buildAlcoholChart, formatAlcoholValue, getAlcoholLevel, sortAlcoholRecords } from '@/utils/alcohol'

const props = defineProps({
  data: { type: Array, default: () => [] },
  userDefault: { type: Boolean, default: true },
})
const records = computed(() => sortAlcoholRecords(props.data))
const latestData = computed(() => ({
  ...records.value[records.value.length - 1], checkType: CHECK_TYPE.ALCOHOL,
}))
const descriptionItems = computed(() => [
  { label: i18n.global.t('common.checkupTime'), value: latestData.value.measuredAt || '—' },
  { label: i18n.global.t('views.alcohol.value'), value: formatAlcoholValue(latestData.value.value), unit: ALCOHOL_UNIT },
  { label: i18n.global.t('views.alcohol.referenceTitle'), value: i18n.global.t(`views.alcohol.levels.${getAlcoholLevel(latestData.value.value)}`) },
])
const chartData = computed(() => buildAlcoholChart(records.value, i18n.global.t('views.alcohol.value')))
</script>

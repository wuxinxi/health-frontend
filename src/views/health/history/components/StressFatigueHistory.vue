<template>
  <HistoryDetailViewer
    v-if="history"
    :description-items="descriptionItems"
    :item-columns="2"
    :latest-data="history.latest"
    :ai-suggestion="aiSuggestion"
    ai-suggestion-max-height="280px"
    :chart-data="chartData"
    chart-type="line"
  />
</template>

<script setup>
import HistoryDetailViewer from '@/components/HealthDetail/HistoryDetailViewer.vue'
import i18n from '@/language'
import { parseTime } from '@/utils/ruoyi'
import { buildPsychHistoryData, loadPsychHistoryInsight } from '@/views/health/report2/psychSummary.js'

const props = defineProps({
  data: {
    type: Array,
    default: () => []
  }
})

const archiveId = computed(() => props.data.find(item => item?.archiveId !== null && item?.archiveId !== undefined)?.archiveId)
const history = computed(() => buildPsychHistoryData(props.data, archiveId.value))
const aiSuggestion = computed(() => loadPsychHistoryInsight({
  records: props.data,
  archiveId: archiveId.value
}).aiSuggestion)

const descriptionItems = computed(() => {
  if (!history.value) return []
  const latest = history.value.latest
  return [
    { label: i18n.global.t('common.checkupTime'), value: parseTime(latest.measuredAt) },
    latest.heartRate !== null ? { label: '心率', value: latest.heartRate, unit: 'bpm' } : null,
    latest.stress !== null ? { label: '压力', value: latest.stress } : null,
    latest.fatigue !== null ? { label: '疲劳', value: latest.fatigue } : null
  ].filter(Boolean)
})

const chartData = computed(() => {
  const points = history.value?.points || []
  const definitions = [
    { key: 'heartRate', label: '心率（bpm）', borderColor: '#11abc7' },
    { key: 'stressScore', label: '压力参考分', borderColor: '#7768df' },
    { key: 'fatigueScore', label: '疲劳参考分', borderColor: '#e5a13a' }
  ]
  return {
    labels: points.map(item => parseTime(item.measuredAt, '{m}-{d} {h}:{i}')),
    datasets: definitions
      .filter(definition => points.some(item => Number.isFinite(item[definition.key])))
      .map(definition => ({
        label: definition.label,
        data: points.map(item => item[definition.key]),
        borderColor: definition.borderColor
      }))
  }
})
</script>

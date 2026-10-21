<template>
  <el-card class="alcohol-result" shadow="never">
    <template #header>{{ $t('route.alcohol') }}</template>
    <div class="reading">
      <span class="reading-label">{{ $t('views.alcohol.value') }}</span>
      <div><strong>{{ formatAlcoholValue(record.value) }}</strong><span class="unit">{{ ALCOHOL_UNIT }}</span></div>
      <el-tag :type="alcoholLevelTypes[level]">{{ $t(`views.alcohol.levels.${level}`) }}</el-tag>
    </div>
    <div v-if="record.measuredAt" class="measured-at">{{ $t('common.checkupTime') }}：{{ record.measuredAt }}</div>
  </el-card>
</template>

<script setup>
import { computed } from 'vue'
import { ALCOHOL_UNIT, alcoholLevelTypes, formatAlcoholValue, getAlcoholLevel } from '@/utils/alcohol'

const props = defineProps({ record: { type: Object, default: () => ({}) } })
const level = computed(() => getAlcoholLevel(props.record.value))
</script>

<style scoped>
.alcohol-result { margin-bottom: 20px; border-radius: 16px; }
.reading { display: flex; flex-direction: column; align-items: center; gap: 16px; padding: 16px; }
.reading-label, .measured-at { color: #64748b; font-size: 14px; }
.reading strong { color: #1e293b; font-size: 40px; }
.unit { margin-left: 8px; color: #64748b; }
.measured-at { margin-top: 12px; text-align: center; }
</style>

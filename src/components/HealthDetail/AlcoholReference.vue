<template>
  <div class="alcohol-reference">
    <div class="reference-title">{{ $t('views.alcohol.referenceTitle') }} ({{ ALCOHOL_UNIT }})</div>
    <div class="reference-levels">
      <el-tag v-for="level in levels" :key="level" :type="alcoholLevelTypes[level]">
        {{ $t(`views.alcohol.levels.${level}`) }}
      </el-tag>
    </div>
    <p>{{ $t('views.alcohol.referenceDescription') }}</p>
  </div>
</template>

<script setup>
import { ALCOHOL_UNIT, alcoholLevelTypes } from '@/utils/alcohol'
const levels = ['below20', 'from20to80', 'atLeast80']
</script>

<style scoped>
.alcohol-reference { padding: 16px; margin: 16px 0; border: 1px solid #e2e8f0; border-radius: 12px; background: #f8fafc; }
.reference-title { font-size: 14px; font-weight: 600; color: #334155; margin-bottom: 12px; }
.reference-levels { display: flex; flex-wrap: wrap; gap: 10px; }
p { color: #64748b; font-size: 13px; line-height: 1.6; margin-bottom: 0; }
</style>

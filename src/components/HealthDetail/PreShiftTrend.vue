<template>
  <div class="pre-shift-trend">
    <div class="project-switch">
      <span>{{ $t('preShift.trendProject') }}</span>
      <el-radio-group v-model="groupKey" size="small">
        <el-radio-button
          v-for="group in PRE_SHIFT_GROUPS"
          :key="group.key"
          :label="group.key"
        >
          {{ $t(group.label) }}
        </el-radio-button>
      </el-radio-group>
    </div>
    <TrendCard :chart-data="chartData" />
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import TrendCard from '@/components/HealthDetail/TrendCard.vue'
import { buildPreShiftChart, PRE_SHIFT_GROUPS } from '@/utils/preShift'

const props = defineProps({
  records: {
    type: Array,
    default: () => [],
  },
})
const { t } = useI18n()
const groupKey = ref('temperature')
const chartData = computed(() =>
  buildPreShiftChart(props.records, groupKey.value, t),
)
</script>

<style scoped>
.project-switch {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 12px;
}

.project-switch > span {
  color: #64748b;
  font-size: 13px;
}
</style>

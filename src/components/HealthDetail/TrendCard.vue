<template>
  <el-card style="margin-bottom: 20px;">
    <template #header>
      <div class="card-header d-flex justify-between align-center">
        <span>{{ $t('common.historyTrends') }}</span>
        <el-switch
          v-if="switchable"
          v-model="isBarChart"
          :active-text="$t('common.barChart')"
          :inactive-text="$t('common.lineChart')"
          @change="handleChartTypeChange"
        />
      </div>
    </template>
    <TrendChart v-if="!isBarChart" :data="computedChartData" />
    <BarChart v-else :data="computedChartData" />
  </el-card>
</template>

<script setup>
import { computed, ref } from 'vue'
import TrendChart from '@/components/TrendChart'
import BarChart from '@/components/BarChart'

const props = defineProps({
  chartData: {
    type: Object,
    required: true
  },
  defaultType: {
    type: String,
    default: 'line',  // 'line' 或 'bar'
    validator: (value) => ['line', 'bar'].includes(value)
  },
  switchable: {
    type: Boolean,
    default: true
  }
})

const isBarChart = ref(props.defaultType === 'bar')
const computedChartData = computed(() => props.chartData)

const emit = defineEmits(['typeChange'])

const handleChartTypeChange = (value) => {
  emit('typeChange', value ? 'bar' : 'line')
}
</script>

<style scoped>
.d-flex {
  display: flex;
}
.justify-between {
  justify-content: space-between;
}
.align-center {
  align-items: center;
}
</style>
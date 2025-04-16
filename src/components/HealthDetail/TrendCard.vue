<template>
  <el-card style="margin-bottom: 20px;">
    <template #header>
      <div class="card-header">
        <span>历史趋势（近10次）</span>
      </div>
    </template>
    <TrendChart :data="computedChartData" />
  </el-card>
</template>

<script setup>
import { computed } from 'vue'
import TrendChart from '@/components/TrendChart'

const props = defineProps({
  chartData: {
    type: Object,
    required: true
  }
})

const computedChartData = computed(() => props.chartData)
</script>
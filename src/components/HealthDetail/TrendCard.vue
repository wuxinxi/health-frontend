<template>
  <el-card class="trend-card-premium" style="margin-bottom: 24px;" shadow="never">
    <template #header>
      <div class="card-header">
        <span class="header-title">{{ $t('common.historyTrends') }}</span>
        <div class="header-actions">
          <el-radio-group 
            v-if="switchable"
            v-model="chartType"
            @change="handleChartTypeChange"
            size="small"
            class="chart-switch-group"
          >
            <el-radio-button label="line">
              <el-icon><DataLine /></el-icon>
              <span>{{ $t('common.lineChart') }}</span>
            </el-radio-button>
            <el-radio-button label="bar">
              <el-icon><DataAnalysis /></el-icon>
              <span>{{ $t('common.barChart') }}</span>
            </el-radio-button>
          </el-radio-group>
        </div>
      </div>
    </template>
    
    <div class="chart-container">
      <TrendChart v-if="chartType === 'line'" :data="computedChartData" />
      <BarChart v-else :data="computedChartData" />
    </div>
  </el-card>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { DataLine, DataAnalysis } from '@element-plus/icons-vue'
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

const chartType = ref(props.defaultType)
const computedChartData = computed(() => props.chartData)

const emit = defineEmits(['typeChange'])

const handleChartTypeChange = (value) => {
  emit('typeChange', value)
}

watch(() => props.defaultType, (val) => {
  chartType.value = val
})
</script>

<style scoped lang="scss">
.trend-card-premium {
  border: 1px solid #f1f5f9;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.03);

  :deep(.el-card__header) {
    padding: 16px 20px;
    border-bottom: 1px solid #f1f5f9;
    
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .header-title {
      font-size: 16px; 
      font-weight: 700;
      color: #1e293b;
      display: flex;
      align-items: center;

      &::before {
        content: '';
        width: 3px;
        height: 16px;
        background: #2b7de9;
        border-radius: 2px;
        margin-right: 10px;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }
    }
  }

  :deep(.el-card__body) {
    padding: 24px;
  }
}

.chart-switch-group {
  background: #f1f5f9 !important;
  padding: 3px;
  border-radius: 8px;
  border: none;
  display: inline-flex;
  -webkit-print-color-adjust: exact !important;
  print-color-adjust: exact !important;

  :deep(.el-radio-button__inner) {
    border: none !important;
    background: transparent !important;
    color: #64748b !important;
    border-radius: 6px !important;
    padding: 6px 14px;
    font-weight: 600;
    font-size: 13px;
    display: flex;
    align-items: center;
    gap: 6px;
    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    box-shadow: none !important;

    .el-icon {
      font-size: 14px;
    }

    &:hover {
      color: #2b7de9 !important;
    }
  }

  :deep(.el-radio-button.is-active .el-radio-button__inner) {
    background: #fff !important;
    color: #2b7de9 !important;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08) !important;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
}

.chart-container {
  min-height: 320px;
}
</style>
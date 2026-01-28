<template>
  <el-card class="reference-card-container" style="margin-bottom: 24px;" shadow="never">
    <template #header>
      <div class="card-header">
        <span class="header-title">{{ $t('common.referenceRange') }}</span>
      </div>
    </template>

    <el-table 
      :data="referenceData" 
      class="refined-table"
      style="width: 100%"
    >
      <el-table-column prop="index" :label="$t('common.metricName')" width="160">
        <template #default="scope">
          <span class="metric-name">{{ scope.row.index }}</span>
        </template>
      </el-table-column>

      <el-table-column :label="$t('common.referenceRange')" :width="rangeWidth" align="center">
        <template #default="scope">
          <div class="range-bar-flex">
            <el-tag type="danger" effect="dark" class="range-tag">{{ scope.row.low }}</el-tag>
            <el-tag type="success" effect="dark" class="range-tag">{{ scope.row.normal }}</el-tag>
            <el-tag type="danger" effect="dark" class="range-tag">{{ scope.row.high }}</el-tag>
          </div>
        </template>
      </el-table-column>

      <el-table-column :label="$t('common.describe')">
        <template #default="scope">
          <span class="desc-text">{{ scope.row.description }}</span>
        </template>
      </el-table-column>
    </el-table>

    <div class="suggestion-box">
      <div class="suggestion-header">
        <el-icon><Warning /></el-icon>
        <span class="label">{{ $t('common.measurementSuggestions') }}：</span>
      </div>
      <div class="suggestion-content">
        {{ measurementAdvice }}
      </div>
    </div>
  </el-card>
</template>

<script setup>
import { Warning } from '@element-plus/icons-vue';

defineProps({
  referenceData: {
    type: Array,
    required: true
  },
  measurementAdvice: {
    type: String,
    required: true
  },
  rangeWidth: {
    type: Number,
    default: 400
  }
})
</script>

<style scoped lang="scss">
.reference-card-container {
  border: 1px solid #f1f5f9;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.03);

  :deep(.el-card__header) {
    padding: 16px 20px;
    border-bottom: 1px solid #f1f5f9;
    
    .header-title {
      font-size: 16px; /* Kept font size */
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

.refined-table {
  border: 1px solid #f1f5f9;
  border-radius: 12px;
  overflow: hidden;

  :deep(.el-table__header-wrapper) {
    th {
      background-color: #f8fafc !important;
      color: #64748b;
      font-weight: 700;
      font-size: 13px;
      padding: 14px 0;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
  }

  :deep(.el-table__row) {
    td {
      padding: 14px 0;
      border-bottom: 1px solid #f1f5f9;
    }
    
    &:last-child td {
      border-bottom: none;
    }
  }

  .metric-name {
    font-weight: 700;
    color: #1e293b;
    padding-left: 12px;
  }

  .range-bar-flex {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 16px; /* Optimized gap for perfect centering */
    
  .range-tag {
      min-width: 40px;
      text-align: center;
      border-radius: 6px;
      border: none;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;

      @media print {
        &.el-tag--success.is-dark {
          background-color: #67c23a !important;
          color: #fff !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        &.el-tag--danger.is-dark {
          background-color: #f56c6c !important;
          color: #fff !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
      }
    }
  }

  .desc-text {
    color: #64748b;
    font-size: 14px;
    line-height: 1.5;
  }
}

.suggestion-box {
  margin-top: 24px;
  background-color: #f8fafc;
  padding: 16px 20px;
  border-radius: 12px;
  border: 1px solid #e2e8f0;

  .suggestion-header {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 4px;
    color: #475569;
    
    .el-icon {
      color: #f59e0b;
      font-size: 16px;
    }
    
    .label {
      font-weight: 700;
      font-size: 14px;
    }
  }

  .suggestion-content {
    font-size: 13px;
    color: #64748b;
    line-height: 1.6;
    padding-left: 24px;
  }
}

:deep(.el-table--border) {
  border: none;
}

:deep(.el-table__inner-wrapper::before) {
  display: none;
}
</style>
<template>
  <el-card class="indicator-card-container" style="margin-bottom: 24px;" shadow="never">
    <template #header>
      <div class="card-header">
        <span class="header-title">{{ title }}</span>
      </div>
    </template>
    
    <el-row :gutter="20" class="indicators-row">
      <el-col 
        :span="colSpan" 
        v-for="item in indicators" 
        :key="item.name" 
        class="indicator-col"
      >
        <div class="item-card">
          <div class="indicator-name">{{ item.name }}</div>
          <div class="value-row">
            <span class="indicator-value">{{ item.value }}</span>
            <span class="indicator-unit">{{ item.unit }}</span>
          </div>
          <div class="status-box">
            <StatusTag 
              :value="item.value"
              :ranges="ranges[item.name]"
              :labels="labels"
            />
          </div>
        </div>
      </el-col>
    </el-row>
  </el-card>
</template>

<script setup>
import StatusTag from '@/components/StatusTag'

defineProps({
  title: {
    type: String,
    required: true
  },
  indicators: {
    type: Array,
    required: true
  },
  ranges: {
    type: Object,
    required: true
  },
  colSpan: {
    type: Number,
    default: 6
  },
  labels: {
    type: Object,
  }
})
</script>

<style scoped lang="scss">
.indicator-card-container {
  border: 1px solid #f1f5f9;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.03);

  :deep(.el-card__header) {
    padding: 16px 20px;
    border-bottom: 1px solid #f1f5f9;
    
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

.indicators-row {
  margin-bottom: -20px;
}

.indicator-col {
  margin-bottom: 20px;
}

.item-card {
  text-align: center;
  padding: 20px;
  background: #f8fafc !important;
  border: 1px solid #f1f5f9;
  border-radius: 12px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  flex-direction: column;
  height: 100%;
  justify-content: center;
  -webkit-print-color-adjust: exact !important;
  print-color-adjust: exact !important;

  &:hover {
    transform: translateY(-4px);
    background: #fff;
    border-color: #2b7de9;
    box-shadow: 0 10px 25px rgba(43, 125, 233, 0.08);
  }

  .indicator-name {
    font-size: 14px; /* Kept 14px */
    color: #64748b;
    margin-bottom: 8px;
  }

  .value-row {
    margin: 4px 0 12px;
    display: flex;
    align-items: baseline;
    justify-content: center;
    gap: 4px;

    .indicator-value {
      font-size: 28px; /* Standard H2 size is around 24-28px, kept visual weight */
      font-weight: 800;
      color: #1e293b;
      font-family: 'Inter', sans-serif;
    }

    .indicator-unit {
      font-size: 14px;
      font-weight: 500;
      color: #94a3b8;
    }
  }

  .status-box {
    display: flex;
    justify-content: center;
    
    :deep(.el-tag) {
      border-radius: 6px;
      font-weight: 600;
      padding: 0 12px;
    }
  }
}
</style>
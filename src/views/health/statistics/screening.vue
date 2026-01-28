<template>
  <div class="app-container">
    <el-card class="box-card" shadow="never">
      <template #header>
        <div class="card-header">
          <div class="header-title">{{ $t('dashboard.screeningStats') }}</div>
          <div class="header-operations">
            <el-button type="primary" class="export-btn" @click="handleExport">
              <el-icon style="margin-right: 4px;"><Download /></el-icon>
              {{ $t('common.export') }}
            </el-button>
          </div>
        </div>
      </template>

      <el-table v-loading="loading" :data="deptList" row-key="deptId"
        :tree-props="{ children: 'children', hasChildren: 'hasChildren' }" class="dept-table" :default-expand-all="true"
        size="large" highlight-current-row style="width: 100%">
        <el-table-column prop="deptName" :label="$t('cockpit.deptName')" min-width="220" fixed>
          <template #default="scope">
            <div class="dept-name-cell" :class="{'is-parent': scope.row.children && scope.row.children.length}">
              <el-icon class="dept-icon">
                <component :is="scope.row.children && scope.row.children.length ? 'OfficeBuilding' : 'Postcard'" />
              </el-icon>
              {{ scope.row.deptName }}
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="targetCount" :label="$t('dashboard.targetPopulation')" min-width="130" align="center">
          <template #default="scope">
            <span class="count-badge">{{ scope.row.targetCount }}</span>
          </template>
        </el-table-column>

        <el-table-column prop="screenedCount" :label="$t('dashboard.screenedPopulation')" min-width="120" align="center">
          <template #default="scope">
            <span class="count-badge primary">{{ scope.row.screenedCount }}</span>
          </template>
        </el-table-column>

        <el-table-column :label="$t('dashboard.screeningCoverage')" min-width="160" align="center">
          <template #default="scope">
            <div class="progress-wrapper">
              <el-progress 
                :percentage="calculateRate(scope.row.screenedCount, scope.row.targetCount)"
                :stroke-width="8"
                :status="getCoverageStatus(calculateRate(scope.row.screenedCount, scope.row.targetCount))"
                :show-text="false"
              />
              <span class="percentage-label" :class="getCoverageStatus(calculateRate(scope.row.screenedCount, scope.row.targetCount))">
                {{ calculateRate(scope.row.screenedCount, scope.row.targetCount) }}%
              </span>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="ad8PositiveCount" :label="$t('dashboard.ad8PositiveCount')" min-width="140" align="center">
          <template #default="scope">
            <span class="count-badge danger">{{ scope.row.ad8PositiveCount }}</span>
          </template>
        </el-table-column>

        <el-table-column :label="$t('dashboard.ad8PositiveRate')" min-width="130" align="center">
          <template #default="scope">
            <span class="rate-text" :class="{'low': calculateRate(scope.row.ad8PositiveCount, scope.row.ad8Count) > 20}">
              {{ calculateRate(scope.row.ad8PositiveCount, scope.row.ad8Count) }}%
            </span>
          </template>
        </el-table-column>

        <el-table-column prop="mmseCount" :label="$t('dashboard.mmseCount')" min-width="130" align="center">
          <template #default="scope">
            <span class="count-badge primary">{{ scope.row.mmseCount || 0 }}</span>
          </template>
        </el-table-column>

        <el-table-column :label="$t('dashboard.mmseCompletionRate')" min-width="160" align="center">
          <template #default="scope">
            <div class="progress-wrapper">
              <el-progress 
                :percentage="calculateRate(scope.row.mmseCount, scope.row.targetCount)"
                :stroke-width="8"
                :color="customColors"
                :show-text="false"
              />
              <span class="percentage-label">
                {{ calculateRate(scope.row.mmseCount, scope.row.targetCount) }}%
              </span>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup name="ScreeningDashboard">
import { getDeptListScreening } from "@/api/system/dept";
const { proxy } = getCurrentInstance();

const loading = ref(true)
const deptList = ref([]);
const deptTotal = ref(0);

const customColors = [
  { color: '#f56c6c', percentage: 20 },
  { color: '#e6a23c', percentage: 40 },
  { color: '#5cb87a', percentage: 60 },
  { color: '#1989fa', percentage: 80 },
  { color: '#6f7ad3', percentage: 100 },
]

function calculateRate(numerator, denominator) {
  if (!denominator || denominator === 0) return 0
  return parseFloat(Number(((numerator / denominator) * 100).toFixed(1)))
}

function getCoverageStatus(rate) {
  if (rate >= 80) return 'success'
  if (rate >= 60) return 'warning'
  return 'exception'
}

function handleExport() {
    proxy.download('health/analysis/screening/export', {
  }, `AD8&MMSE_统计${new Date().getTime()}.xlsx`)

}

getDeptScreening()
function getDeptScreening() {
  getDeptListScreening().then((response) => {
    deptList.value = proxy.handleTree(response.rows, "deptId");
    deptTotal.value = response.total;
    loading.value = false;
  })
}
</script>

<style scoped lang="scss">
.app-container {
  padding: 24px;
  background: #f8fafc;
  min-height: calc(100vh - 84px);
}

.box-card {
  border-radius: 16px;
  border: none;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.02);
  background: #fff;
  overflow: visible;

  :deep(.el-card__header) {
    padding: 20px 24px;
    border-bottom: 1px solid #f1f5f9;
    background: transparent;
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    
    .header-title {
      font-size: 18px;
      font-weight: 700;
      color: #1e293b;
      display: flex;
      align-items: center;

      &::before {
        content: '';
        width: 4px;
        height: 18px;
        background: #2b7de9;
        border-radius: 2px;
        margin-right: 12px;
      }
    }
  }
}

.dept-table {
  margin-top: 8px;
  border: 1px solid #f1f5f9;
  border-radius: 12px;
  overflow: hidden;

  :deep(.el-table__header-wrapper) {
    th {
      background-color: #f8fafc;
      color: #64748b;
      font-weight: 700;
      font-size: 13px;
      padding: 16px 0;
    }
  }

  :deep(.el-table__row) {
    transition: background-color 0.2s;
    
    td {
      padding: 14px 0;
      border-bottom: 1px solid #f1f5f9;
    }

    &:hover > td {
      background-color: #f8fafc !important;
    }
  }

  .dept-name-cell {
    display: inline-flex;
    align-items: center;
    font-weight: 500;
    color: #475569;
    position: relative;

    .dept-icon {
      margin-right: 10px;
      font-size: 16px;
      color: #94a3b8;
      flex-shrink: 0;
    }

    &.is-parent {
      font-weight: 700;
      color: #1e293b;
      font-size: 14px;
      
      .dept-icon {
        color: #2b7de9;
        font-size: 18px;
      }
    }
  }

  :deep(.el-table__indent) {
    padding-left: 28px !important;
  }

  :deep(.el-table__row--level-0) {
    background-color: #fbfcfe !important;
  }

  .count-badge {
    display: inline-block;
    padding: 2px 10px;
    background: #f1f5f9;
    border-radius: 8px;
    color: #64748b;
    font-weight: 700;
    font-family: 'Inter', sans-serif;
    font-size: 13px;
    min-width: 40px;

    &.primary {
      background: rgba(43, 125, 233, 0.08);
      color: #2b7de9;
    }
    
    &.danger {
      background: rgba(239, 68, 68, 0.08);
      color: #ef4444;
    }

    &.warning {
      background: rgba(239, 68, 68, 0.08);
      color: #f59e0b;
    }
  }

  .progress-wrapper {
    padding: 0 10px;
    
    .percentage-label {
      font-size: 12px;
      font-weight: 600;
      color: #64748b;
      margin-top: 4px;
      display: block;
    }
  }

  .rate-text {
    font-weight: 700;
    color: #475569;
    font-size: 13px;
    
    &.high { color: #10b981; }
    &.mid { color: #f59e0b; }
    &.low { color: #ef4444; }
  }
}

.export-btn {
  border-radius: 10px;
  padding: 10px 20px;
  font-weight: 600;
  box-shadow: 0 4px 12px rgba(43, 125, 233, 0.2);
  transition: all 0.3s;

  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 6px 16px rgba(43, 125, 233, 0.3);
  }
}

:deep(.el-table--border) {
  border: none;
}

:deep(.el-table__inner-wrapper::before) {
  display: none;
}
</style>

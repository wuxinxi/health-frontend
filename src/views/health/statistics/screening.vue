<template>
  <div class="app-container">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>{{ $t('dashboard.screeningStats') }}</span>
          <div class="header-operations">
            <el-button type="primary" @click="handleExport">{{ $t('common.export') }}</el-button>
          </div>
        </div>
      </template>

      <el-table v-loading="loading" :data="deptList" row-key="deptId"
        :tree-props="{ children: 'children', hasChildren: 'hasChildren' }" class="dept-table" :default-expand-all=true
        border size="large" highlight-current-row style="width: 100%">
        <el-table-column prop="deptName" :label="$t('cockpit.deptName')" min-width="200" show-overflow-tooltip fixed>
          <template #default="scope">
            <span :class="{ 'highlight': scope.row.archiveCount > 0 }" style="font-size: 16px;">
              <i class="el-icon-s-flag" style="margin-right:6px;color:#409EFF"></i>
              {{ scope.row.deptName }}
            </span>
          </template>
        </el-table-column>

        <el-table-column prop="targetCount" :label="$t('dashboard.targetPopulation')" min-width="150" align="center" />

        <el-table-column prop="screenedCount" :label="$t('dashboard.screenedPopulation')" min-width="120"
          align="center" />

        <el-table-column :label="$t('dashboard.screeningCoverage')" min-width="140" align="center">
          <template #default="scope">
            <el-progress :percentage="calculateRate(scope.row.screenedCount, scope.row.targetCount)"
              :status="getCoverageStatus(calculateRate(scope.row.screenedCount, scope.row.targetCount))">
              <template #default="{ percentage }">
                <span class="percentage-value">{{ percentage }}%</span>
              </template>
            </el-progress>
          </template>
        </el-table-column>

        <el-table-column prop="ad8PositiveCount" :label="$t('dashboard.ad8PositiveCount')" min-width="150"
          align="center" />

        <el-table-column :label="$t('dashboard.ad8PositiveRate')" min-width="140" align="center">
          <template #default="scope">
            <span>{{ calculateRate(scope.row.ad8PositiveCount, scope.row.ad8Count) }}%</span>
          </template>
        </el-table-column>

        <el-table-column prop="mmseCount" :label="$t('dashboard.mmseCount')" min-width="140" align="center" />

        <el-table-column :label="$t('dashboard.mmseCompletionRate')" min-width="140" align="center">
          <template #default="scope">
            <el-progress :percentage="calculateRate(scope.row.mmseCount, scope.row.targetCount)"
              :color="customColors">
              <template #default="{ percentage }">
                <span class="percentage-value">{{ percentage }}%</span>
              </template>
            </el-progress>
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

<style scoped>
.app-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.percentage-value {
  display: block;
  margin-top: 10px;
  font-size: 12px;
}
</style>

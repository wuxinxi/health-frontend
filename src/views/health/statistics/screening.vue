<template>
  <div class="app-container">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>{{ $t('dashboard.screeningStats') }}</span>
          <div class="header-operations" v-if="false">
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
            <span>{{ calculateRate(scope.row.ad8PositiveCount, scope.row.screenedCount) }}%</span>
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
import { ref, onMounted } from 'vue'
import { getDeptListScreening } from "@/api/system/dept";
const { proxy } = getCurrentInstance();

const loading = ref(false)
const tableData = ref([])
const deptList = ref([]);
const deptTotal = ref(0);

// 模拟数据
const mockData = [
  {
    id: 1,
    deptName: '全区合计',
    targetCount: 15000,
    screenedCount: 8500,
    ad8PositiveCount: 1200,
    mmseCount: 1080,
    children: [
      {
        id: 11,
        name: '幸福街道',
        targetCount: 5000,
        screenedCount: 3000,
        ad8PositiveCount: 450,
        mmseCount: 400
      },
      {
        id: 12,
        name: '和平街道',
        targetCount: 4000,
        screenedCount: 2500,
        ad8PositiveCount: 300,
        mmseCount: 280
      },
      {
        id: 13,
        name: '建设街道',
        targetCount: 3000,
        screenedCount: 1800,
        ad8PositiveCount: 250,
        mmseCount: 240
      },
      {
        id: 14,
        name: '花园社区',
        targetCount: 3000,
        screenedCount: 1200,
        ad8PositiveCount: 200,
        mmseCount: 160
      }
    ]
  }
]

const customColors = [
  { color: '#f56c6c', percentage: 20 },
  { color: '#e6a23c', percentage: 40 },
  { color: '#5cb87a', percentage: 60 },
  { color: '#1989fa', percentage: 80 },
  { color: '#6f7ad3', percentage: 100 },
]

onMounted(() => {
  loading.value = true
  // 模拟API请求延迟
  setTimeout(() => {
    tableData.value = mockData
    loading.value = false
  }, 500)
})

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
  console.log('Exporting data...')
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

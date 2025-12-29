<template>
  <div class="cockpit-container">
    <!-- 顶部统计卡片 -->
    <div class="summary-cards">
      <el-card class="summary-card" shadow="hover">
        <div class="card-content">
          <i class="el-icon-office-building card-icon"></i>
          <div>
            <div class="card-title">{{ $t('cockpit.deptCount') }}</div>
            <div class="card-value">{{ deptTotal }}</div>
          </div>
        </div>
      </el-card>
      <el-card class="summary-card" shadow="hover">
        <div class="card-content">
          <i class="el-icon-user card-icon"></i>
          <div>
            <div class="card-title">{{ $t('cockpit.registerCount') }}</div>
            <div class="card-value">{{ archiveTotal }}</div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 树形表格 -->
    <el-table
      v-loading="loading"
      :data="deptList"
      row-key="deptId"
      :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
      class="dept-table"
      :default-expand-all=true
      border
      size="large"
      highlight-current-row
      style="width: 100%"
    >
      <el-table-column prop="deptName" :label="$t('cockpit.deptName')" min-width="260">
        <template #default="scope">
          <span :class="{'highlight': scope.row.archiveCount > 0}" style="font-size: 16px;">
            <i class="el-icon-s-flag" style="margin-right:6px;color:#409EFF"></i>
            {{ scope.row.deptName }}
          </span>
        </template>
      </el-table-column>
      <el-table-column prop="archiveCount" :label="$t('cockpit.registerCount')" min-width="120" align="center">
        <template #default="scope">
          <span :class="{'zero': scope.row.archiveCount === 0}" style="font-size: 16px;">
            {{ scope.row.archiveCount }}
          </span>
        </template>
      </el-table-column>
      <el-table-column :label="$t('cockpit.proportion')" align="center" min-width="180">
        <template #default="scope">
          <div style="display:flex;align-items:center;gap:8px;">
            <el-progress
              :percentage="getPercent(scope.row.archiveCount)"
              :stroke-width="14"
              color="#409EFF"
              style="flex:1"
              :show-text="false"
            />
            <span style="min-width:48px;text-align:right;">{{ getPercent(scope.row.archiveCount) }}%</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column :label="$t('device.createTime')" align="center" prop="createTime" min-width="150" style="font-size: 16px;">
        <template #default="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup name="Cockpit">
import { getDeptListInfo } from "@/api/system/dept";
import { getCurrentInstance, ref } from "vue";
const { proxy } = getCurrentInstance();

const deptList = ref([]);
const loading = ref(true);
const deptTotal = ref(0);
const archiveTotal = ref(0);

function getDeptList() {
  getDeptListInfo().then((response) => {
    deptList.value = proxy.handleTree(response.rows, "deptId");
    deptTotal.value = response.total;
    archiveTotal.value = response.rows.reduce((sum, item) => sum + (item.archiveCount || 0), 0);
    loading.value = false;
  });
}

function getPercent(count) {
  if (!archiveTotal.value) return 0;
  return parseFloat(((count / archiveTotal.value) * 100).toFixed(1));
}

getDeptList();
</script>

<style scoped>
.cockpit-container {
  padding: 24px;
  background: #f6f9fb;
  min-height: 100vh;
}
.summary-cards {
  display: flex;
  gap: 24px;
  margin-bottom: 24px;
}
.summary-card {
  flex: 1;
  border-radius: 12px;
  background: #fff;
  border: none;
}
.card-content {
  display: flex;
  align-items: center;
  gap: 16px;
}
.card-icon {
  font-size: 40px;
  color: #409EFF;
}
.card-title {
  font-size: 16px;
  color: #888;
}
.card-value {
  font-size: 28px;
  font-weight: bold;
  color: #222;
}
.dept-table {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(64,158,255,0.05);
}
.highlight {
  /* color: #409EFF; */
  font-weight: bold;
}
.zero {
  color: #bbb;
}

</style>
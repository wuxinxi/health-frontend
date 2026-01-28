<template>
  <div class="cockpit-container">
    <!-- 顶部统计卡片 -->
    <div class="summary-cards">
      <el-card class="summary-card" shadow="never">
        <div class="card-content">
          <div class="icon-box">
            <el-icon><OfficeBuilding /></el-icon>
          </div>
          <div>
            <div class="card-title">{{ $t('cockpit.deptCount') }}</div>
            <div class="card-value">{{ deptTotal }}</div>
          </div>
        </div>
      </el-card>
      <el-card class="summary-card" shadow="never">
        <div class="card-content">
          <div class="icon-box">
            <el-icon><User /></el-icon>
          </div>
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
      :default-expand-all="true"
      size="large"
      highlight-current-row
      style="width: 100%"
    >
      <el-table-column prop="deptName" :label="$t('cockpit.deptName')" min-width="260">
        <template #default="scope">
          <div 
            class="dept-name-cell" 
            :class="{
              'is-parent': scope.row.children && scope.row.children.length,
              'is-child': !scope.row.children || !scope.row.children.length
            }"
          >
            <el-icon class="dept-icon">
              <component :is="scope.row.children && scope.row.children.length ? 'OfficeBuilding' : 'Postcard'" />
            </el-icon>
            {{ scope.row.deptName }}
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="archiveCount" :label="$t('cockpit.registerCount')" min-width="120" align="center">
        <template #default="scope">
          <span class="count-badge" :class="{'has-data': scope.row.archiveCount > 0}">
            {{ scope.row.archiveCount }}
          </span>
        </template>
      </el-table-column>
      <el-table-column :label="$t('cockpit.proportion')" align="center" min-width="180">
        <template #default="scope">
          <div class="progress-wrapper">
            <el-progress
              :percentage="getPercent(scope.row.archiveCount)"
              :stroke-width="8"
              color="#2b7de9"
              style="flex:1"
              :show-text="false"
            />
            <span class="percentage-text">{{ getPercent(scope.row.archiveCount) }}%</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column :label="$t('device.createTime')" align="center" prop="createTime" min-width="150">
        <template #default="scope">
          <span class="time-cell">{{ parseTime(scope.row.createTime) }}</span>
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

<style scoped lang="scss">
.cockpit-container {
  padding: 24px;
  background: #f8fafc;
  min-height: calc(100vh - 84px);
}

.summary-cards {
  display: flex;
  gap: 24px;
  margin-bottom: 24px;
}

.summary-card {
  flex: 1;
  border-radius: 16px;
  background: #fff;
  border: none;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.03);
  overflow: hidden;
  position: relative;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 4px;
    background: linear-gradient(90deg, #2b7de9, #60a5fa);
    opacity: 0.6; /* Static subtle indicator */
  }

  .card-content {
    display: flex;
    align-items: center;
    padding: 24px;
    gap: 20px;
  }

  .icon-box {
    width: 56px;
    height: 56px;
    border-radius: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(43, 125, 233, 0.08);
    color: #2b7de9;
    font-size: 24px;
  }

  .card-title {
    font-size: 14px;
    font-weight: 600;
    color: #64748b;
    margin-bottom: 4px;
    letter-spacing: 0.5px;
  }

  .card-value {
    font-size: 32px;
    font-weight: 800;
    color: #1e293b;
    font-family: 'Inter', sans-serif;
  }
}

.dept-table {
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.02);
  border: 1px solid #f1f5f9;
  padding: 8px;

  :deep(.el-table__header-wrapper) {
    th {
      background-color: #f8fafc;
      color: #64748b;
      font-weight: 700;
      font-size: 13px;
      padding: 16px 0;
      border-bottom: 1px solid #e2e8f0;
    }
  }

  :deep(.el-table__row) {
    cursor: pointer;
    transition: background-color 0.2s;
    
    td {
      padding: 16px 0;
      border-bottom: 1px solid #f1f5f9;
    }

    &:hover > td {
      background-color: #f8fafc !important;
    }

    &.el-table__row--highlight-current > td {
      background-color: rgba(43, 125, 233, 0.05) !important;
    }
  }

  .dept-name-cell {
    display: inline-flex;
    align-items: center;
    font-weight: 500;
    color: #475569;
    padding: 6px 0;
    position: relative;

    .dept-icon {
      margin-right: 12px;
      font-size: 16px;
      color: #94a3b8;
      transition: all 0.3s;
      flex-shrink: 0;
    }

    &.is-parent {
      font-weight: 700;
      color: #0f172a;
      font-size: 15px;

      .dept-icon {
        color: #2b7de9;
        font-size: 18px;
        opacity: 1;
      }
    }
  }

  :deep(.el-table__indent) {
    padding-left: 32px !important; /* 加大缩进步长，形成错落感 */
  }

  /* 针对不同层级的行背景进行显著区分 */
  :deep(.el-table__row--level-0) {
    background-color: #f8fafc !important; /* 顶层沉浸式背景 */
    
    td {
      border-bottom: 2px solid #fff; /* 增加视觉间隙 */
    }
  }
  
  :deep(.el-table__row--level-1) {
    background-color: #fff !important;
    
    .dept-icon {
      opacity: 0.6; /* 子项图标略微淡化 */
    }
  }

  .count-badge {
    padding: 2px 14px;
    background: #f1f5f9;
    border-radius: 12px;
    color: #64748b;
    font-weight: 700;
    font-size: 13px;
    font-family: 'Inter', sans-serif;
    min-width: 48px;
    display: inline-block;
    border: 1px solid #e2e8f0;

    &.has-data {
      background: linear-gradient(135deg, #2b7de9, #60a5fa);
      color: #fff;
      border: none;
      box-shadow: 0 4px 10px rgba(43, 125, 233, 0.2);
    }
  }

  .progress-wrapper {
    display: flex;
    align-items: center;
    gap: 12px;
    
    .percentage-text {
      min-width: 45px;
      text-align: right;
      font-size: 13px;
      font-weight: 600;
      color: #64748b;
    }
  }

  .time-cell {
    color: #94a3b8;
    font-size: 13px;
  }
}

:deep(.el-table--border) {
  border: none;
}

:deep(.el-table__inner-wrapper::before) {
  display: none;
}
</style>
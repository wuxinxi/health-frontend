<template>
  <div class="rppg-card consensus-card">
    <div class="header-row">
      <div>
        <div class="card-header">SIGNAL CONSENSUS</div>
        <div class="card-title" style="margin-bottom: 0;">rPPG 多算法共识</div>
      </div>
    </div>
    
    <div class="table-container">
      <el-table :data="consensusList" style="width: 100%" class="custom-table" :header-cell-style="{ background: '#F5F7FA', color: '#0088A8', textAlign: 'center', fontSize: '13px', fontWeight: 'bold' }" :cell-style="{ textAlign: 'center', fontSize: '13px', color: '#303133', fontWeight: '500' }">
        <el-table-column prop="algo" label="算法"></el-table-column>
        <el-table-column prop="hr" label="心率">
          <template #default="scope">
            <div class="cell-border">{{ scope.row.hr }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="snr" label="信噪比">
          <template #default="scope">
            <div class="cell-border">{{ scope.row.snr }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="periodicity" label="周期性">
          <template #default="scope">
            <div class="cell-border">{{ scope.row.periodicity }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态">
          <template #default="scope">
            <div class="cell-border status-active">{{ scope.row.status }}</div>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup>
defineProps({
  consensusList: {
    type: Array,
    default: () => []
  }
})
</script>

<style lang="scss" scoped>
.header-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
}

.table-container {
  border: 1px solid var(--rppg-border);
  border-radius: var(--rppg-radius);
  overflow: hidden;
}

/* 深度定制 Element Plus 表格以符合 UI 图的带圆角外框效果 */
:deep(.custom-table) {
  --el-table-border-color: transparent;
  
  .el-table__inner-wrapper::before {
    display: none;
  }
  
  .cell-border {
    border: 1px solid var(--rppg-border);
    border-radius: 4px;
    padding: 6px 0;
    margin: 4px 8px;
    background: #F8FBFC;
  }
  
  .status-active {
    color: var(--rppg-primary);
  }
}
</style>

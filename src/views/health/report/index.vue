<template>
    <el-card class="archive-card">
      <div class="header-bar">
        <el-tabs v-model="activeTab" class="header-tab">
          <el-tab-pane label="健康报告(简版)" name="simple">
            <Report></Report>
          </el-tab-pane>

          <el-tab-pane label="健康报告" name="report">
            
          </el-tab-pane>
        </el-tabs>
      
      </div>
    </el-card>
  </template>
  
  <script setup name="HelathReport">
  import Report from './Report.vue'
  const { proxy } = getCurrentInstance()
  
  const activeTab = ref('simple')
  
  onMounted(() => {
    
  })
  
  </script>
  
  <style scoped>
  .archive-card {
    margin: 24px;
  }
  .header-bar {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    /* 吸顶相关样式 */
    position: sticky;
    top: 0;
    z-index: 10; /* 保证在上层 */
    background: #fff; /* 避免内容穿透 */
  }
  .edit-btn {
    margin: 12px 24px 0 0;
    font-size: 16px;
    color: #2b7bff;
  }
  
  .header-tab {
      flex: auto;
      height: 100%;
      display: flex;
      flex-direction: column;
  }
  </style>
  
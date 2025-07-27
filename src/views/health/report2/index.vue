<template>
    <el-card class="archive-card">
      <div class="header-bar">
        <el-tabs v-model="activeTab" class="header-tab" sticky>
          <el-tab-pane label="历史趋势" name="trend" />
          <el-tab-pane label="健康报告(简版)" name="simple" />
          <el-tab-pane label="健康报告" name="report" />
        </el-tabs>
      </div>
      <div class="content-container">
        <div v-if="activeTab === 'trend'" class="tab-content">
          <div class="scroll-area">
            <keep-alive>
              <HistoryTrend key="trend" />
            </keep-alive>
          </div>
        </div>
        <div v-if="activeTab === 'simple'" class="tab-content">
          <div class="scroll-area">
            <keep-alive>
              <Report key="simple" :enable-ai="false"/>
            </keep-alive>
          </div>
        </div>
        <div v-else-if="activeTab === 'report'" class="tab-content">
          <div class="scroll-area">
            <keep-alive>
              <Report :enable-ai="true" key="report"/>
            </keep-alive>
          </div>
        </div>
      </div>
    </el-card>
  </template>
  
  <script setup name="HealthReport">
import { getCurrentInstance, ref } from 'vue'
import HistoryTrend from './HistoryTrend.vue'
import Report from './Report.vue'

const { proxy } = getCurrentInstance()

const activeTab = ref('trend')

onMounted(() => {
  
})

</script>
  
  <style scoped>
  .archive-card {
    margin: 12px;
    padding: 0;
  }
  
  .header-bar {
    padding: 0px 12px;
    background: #fff;
    box-shadow: 0 2px 8px #f0f1f2;
    z-index: 1;
  }
  
  .content-container {
    position: relative;
    width: 100%;
    height: calc(100vh - 200px);
  }

  .tab-content {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
  }

  .scroll-area {
    height: 100%;
    overflow: auto;
    padding: 16px;
    width: 100%;
    box-sizing: border-box;
  }
  </style>
    
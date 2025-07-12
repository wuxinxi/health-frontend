<template>
  <el-card class="archive-card">
    <div class="header-bar">
      <el-tabs v-model="activeTab" class="header-tab">
        <el-tab-pane label="健康报告(简版)" name="simple" />
        <el-tab-pane label="健康报告" name="report" />
      </el-tabs>
    </div>
    <div class="scroll-area">
      <Report v-if="activeTab === 'simple'" />
      <!-- 其它内容可按需添加 -->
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
  margin: 12px;
  padding: 0;
}

.header-bar {
  padding: 0px 12px;
  background: #fff;
  box-shadow: 0 2px 8px #f0f1f2;
  z-index: 1;
}

.scroll-area {
  max-height: calc(100vh - 200px);
  overflow: auto;
  padding: 16px;
}
</style>
  
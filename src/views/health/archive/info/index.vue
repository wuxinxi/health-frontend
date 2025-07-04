<template>
  <el-card class="archive-card">
    <div class="header-bar">
      <el-tabs v-model="activeTab" class="header-tab">
        <el-tab-pane label="基本信息" name="base">
          <BaseInfoForm ref="baseFormRef" />
        </el-tab-pane>
        <el-tab-pane label="其他信息" name="other">
          <OtherInfoForm ref="otherFormRef" />
        </el-tab-pane>
      </el-tabs>
      <el-button type="text" class="edit-btn" @click="handleUpdateClick">
        {{ '保存' }}
      </el-button>
    </div>
  </el-card>
</template>

<script setup name="Info">
import { ref } from 'vue'
import BaseInfoForm from './BaseInfoForm.vue'
import OtherInfoForm from './OtherInfoForm.vue'

// 通过 ref 调用子保存组件事件
const baseFormRef = ref()
const otherFormRef = ref()

const activeTab = ref('base')

function handleUpdateClick() {
  baseFormRef.value.handleUpdateClick()
  otherFormRef.value.handleUpdateClick()
}

</script>

<style scoped>
.archive-card {
  margin: 24px;
}
.header-bar {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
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
.header-tab:deep(.el-tabs__content) {
    flex-grow: 1;
    overflow-y: scroll;
}
</style>

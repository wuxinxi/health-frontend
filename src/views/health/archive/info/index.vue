<template>
  <el-card class="archive-card">
    <div class="header-bar">
      <el-tabs v-model="activeTab" class="archive-tabs">
        <el-tab-pane label="基本信息" name="base">
          <BaseInfoForm :editable="editable" />
        </el-tab-pane>
        <el-tab-pane label="其他信息" name="other">
          <OtherInfoForm :editable="editable" />
        </el-tab-pane>
      </el-tabs>
      <el-button type="text" class="edit-btn" @click="toggleEdit">
        {{ editable ? '保存' : '编辑' }}
      </el-button>
    </div>
  </el-card>
</template>

<script setup name="Info">
import { ref } from 'vue'
import BaseInfoForm from './BaseInfoForm.vue'
import OtherInfoForm from './OtherInfoForm.vue'

const activeTab = ref('base')
const editable = ref(false)

function toggleEdit() {
  // 这里可以加保存逻辑
  editable.value = !editable.value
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
</style>

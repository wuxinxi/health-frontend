<template>
  <el-card>
    <el-tabs v-model="activeTab">
      <el-tab-pane label="基本信息" name="base">
        <BaseInfoForm />
      </el-tab-pane>
      <el-tab-pane label="其他信息" name="other">
        <OtherInfoForm />
      </el-tab-pane>
    </el-tabs>
  </el-card>
</template>

<script setup name="Info">
import { ref } from 'vue'
import BaseInfoForm from './BaseInfoForm.vue'
import OtherInfoForm from './OtherInfoForm.vue'

const activeTab = ref('base')
</script>

<style scoped>
.el-card {
  margin: 24px;
}
</style>

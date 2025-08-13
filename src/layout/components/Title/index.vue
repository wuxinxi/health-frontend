<template>
  <el-drawer v-model="drawerVisible" :with-header="false" direction="rtl" size="400px">
    <div class="title-settings">
      <el-form :model="form" label-width="100px">
        <el-form-item label="登录页标题">
          <el-input v-model="form.loginTitle" placeholder="请输入登录页标题" />
        </el-form-item>

        <el-form-item label="侧边栏标题">
          <el-input v-model="form.sidebarTitle" placeholder="请输入侧边栏标题" />
        </el-form-item>

        <el-form-item label="应用标题">
          <el-input v-model="form.appTitle" placeholder="请输入应用标题" />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="saveSettings">保存设置</el-button>
          <el-button @click="resetSettings">重置</el-button>
        </el-form-item>
      </el-form>
    </div>
  </el-drawer>
</template>

<script setup>
import useSettingsStore from '@/store/modules/settings'
import { ElMessage } from 'element-plus'
import { ref } from 'vue'

const settingsStore = useSettingsStore()
const drawerVisible = ref(false)

const form = ref({
  loginTitle: '健康管理系统',
  sidebarTitle: '健康管理',
  appTitle: '健康大数据平台'
})

const saveSettings = () => {
  settingsStore.setTitles(form.value)
  ElMessage.success('标题设置已保存')
  drawerVisible.value = false
}

const resetSettings = () => {
  form.value = {
    loginTitle: '健康管理系统',
    sidebarTitle: '健康管理', 
    appTitle: '健康大数据平台'
  }
}

function openMetaTitle() {
  drawerVisible.value = true
}

defineExpose({
  openMetaTitle,
})
</script>

<style lang="scss" scoped>
.title-settings {
  padding: 20px;

  :deep(.el-form-item) {
    margin-bottom: 22px;
  }

  .el-form-item__content {
    justify-content: flex-end;
  }
}
</style>
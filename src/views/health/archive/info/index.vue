<template>
  <el-card class="archive-card">
    <div class="header-bar">
      <el-tabs v-model="activeTab" class="header-tab">
        <el-tab-pane :label="$t('views.baseInfo')" name="base">
          <BaseInfoForm ref="baseFormRef" :otherInfoInstance="otherFormRef" v-if="otherFormRef"/>
          <BaseInfoForm ref="baseFormRef" v-else/>
        </el-tab-pane>
        <el-tab-pane :label="$t('views.otherInfo')" name="other">
          <OtherInfoForm ref="otherFormRef" />
        </el-tab-pane>
      </el-tabs>
      <el-button type="text" class="edit-btn" @click="handleUpdateClick">
         {{ isEdit ? i18n.global.t('common.submit') : i18n.global.t('common.add') }}
      </el-button>
    </div>
  </el-card>
</template>

<script setup name="Info">
import i18n from '@/language'
import BaseInfoForm from './BaseInfoForm.vue'
import OtherInfoForm from './OtherInfoForm.vue'
const { proxy } = getCurrentInstance()

// 通过 ref 调用子保存组件事件
const baseFormRef = ref()
const otherFormRef = ref()

const deptId = ref(null)
const isEdit = ref(true)

const activeTab = ref('base')

function handleUpdateClick() {
  if (isEdit.value) {
    baseFormRef.value.handleUpdateClick()
    otherFormRef.value.handleSaveOrUpdateClick()
  } else { 
    addArchive()
  }
}

function addArchive() {
  baseFormRef.value.handleCreateClick(deptId.value)
}

onMounted(() => {
  const archiveId = proxy.$route.params.id
  if (archiveId === null || archiveId === undefined) {
    isEdit.value = false
  }
  if (proxy.$route.query.d_id) {
    deptId.value = proxy.$route.query.d_id
  }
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

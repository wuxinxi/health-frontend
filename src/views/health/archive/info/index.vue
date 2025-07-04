<template>
  <el-card class="archive-card">
    <div class="header-bar">
      <el-tabs v-model="activeTab" class="header-tab">
        <el-tab-pane label="基本信息" name="base">
          <BaseInfoForm ref="baseFormRef" :otherInfoInstance="otherFormRef"/>
        </el-tab-pane>
        <el-tab-pane label="其他信息" name="other">
          <OtherInfoForm ref="otherFormRef" />
        </el-tab-pane>
      </el-tabs>
      <el-button type="text" class="edit-btn" @click="handleUpdateClick">
         {{ isEdit ?'修改' : '保存' }}
      </el-button>
    </div>
  </el-card>
</template>

<script setup name="Info">
import BaseInfoForm from './BaseInfoForm.vue'
import OtherInfoForm from './OtherInfoForm.vue'
const { proxy } = getCurrentInstance()

// 通过 ref 调用子保存组件事件
const baseFormRef = ref()
const otherFormRef = ref()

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
  // const archiveVo = {
  //   archive: {
      
  //   }
  // }
  // addArchiveDetail(archiveVo).then((res) => {

  // })

  baseFormRef.value.handleCreateClick()
}

onMounted(() => {
  const archiveId = proxy.$route.params.id
  if (archiveId === null || archiveId === undefined) {
    isEdit.value = false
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
.header-tab:deep(.el-tabs__content) {
    flex-grow: 1;
    overflow-y: scroll;
}
</style>

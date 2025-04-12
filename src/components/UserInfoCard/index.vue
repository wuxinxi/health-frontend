<template>
  <el-card>
    <el-row :gutter="20" align="middle">
      <el-col :span="2">
        <el-avatar :size="64" :src="userInfo.avatar" />
      </el-col>
      <el-col :span="22">
        <el-descriptions :column="3" border size="large">
          <el-descriptions-item label="姓名">
            {{ userInfo.name }} 
            <el-tag size="small" type="info" style="margin-left: 8px">{{ userInfo.gender }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="年龄">{{ userInfo.age }}岁</el-descriptions-item>
          <el-descriptions-item label="手机号码">{{ userInfo.phone }}</el-descriptions-item>
          <el-descriptions-item label="家庭住址" :span="3">{{ userInfo.address }}</el-descriptions-item>
        </el-descriptions>
      </el-col>
    </el-row>
  </el-card>
</template>

<script setup>
const props = defineProps({
  userInfo: {
    type: Object,
    required: true,
    default: () => ({
      avatar: 'https://placeholder.co/100',
      name: '',
      gender: '',
      age: '',
      phone: '',
      address: ''
    })
  }
})
</script>
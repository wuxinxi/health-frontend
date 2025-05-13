<template>
  <el-card>
    <el-row :gutter="20" align="middle">
      <el-col :span="2">
        <el-avatar :size="64" :src="userInfo.avatar" />
      </el-col>
      <el-col :span="22">
        <el-descriptions :column="3" border size="large">
          <el-descriptions-item :label="getString('user.name')">
            {{ userInfo.name }} 
            <el-tag size="small" type="info" style="margin-left: 8px">{{ getGender(userInfo.gender) }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item :label="getString('user.age')">{{ calculateAge(userInfo.birthday) }}{{ getString('user.ageSuffix') }}</el-descriptions-item>
          <el-descriptions-item :label="getString('user.phone')">{{ desensitizePhoneNumber(userInfo.selfPhone) }}</el-descriptions-item>
          <el-descriptions-item :label="getString('user.address')" :span="3">{{ userInfo.address }}</el-descriptions-item>
        </el-descriptions>
      </el-col>
    </el-row>
  </el-card>
</template>

<script setup>
const { proxy } = getCurrentInstance();
const { sys_user_sex } = proxy.useDict('sys_user_sex');
import { calculateAge, desensitizePhoneNumber } from '@/utils'
import { getString } from '@/language';
const props = defineProps({
  userInfo: {
    type: Object,
    required: true,
    default: () => ({
      avatar: 'https://placeholder.co/100',
      name: '',
      gender: 0,
      birthday: '',
      selfPhone: '',
      address: ''
    })
  }
})

const getGender = (value) => {
  return sys_user_sex.value.find(item => item.value === value+"")?.label || '';
}
</script>
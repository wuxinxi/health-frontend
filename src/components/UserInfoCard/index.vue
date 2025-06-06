<template>
  <el-card>
    <el-row :gutter="20" align="middle">
      <el-col :span="2">
        <UserAvatar :src="userInfo.avatar" class="avatar" :name="userInfo.name" />
      </el-col>
      <el-col :span="22">
        <el-descriptions :column="3" border size="large">
          <el-descriptions-item :label="$t('user.name')">
            {{ userInfo.name }} 
            <el-tag size="small" type="info" style="margin-left: 8px">{{ getGender(userInfo.gender) }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item :label="$t('user.age')">{{ calculateAge(userInfo.birthday) }} {{ $t('user.ageSuffix') }}</el-descriptions-item>
          <el-descriptions-item :label="$t('user.phone')">{{ desensitizePhoneNumber(userInfo.selfPhone) }}</el-descriptions-item>
          <el-descriptions-item :label="$t('user.address')" :span="3">{{ userInfo.address }}</el-descriptions-item>
        </el-descriptions>
      </el-col>
    </el-row>
  </el-card>
</template>

<script setup>
import UserAvatar from '@/components/UserAvatar'
const { proxy } = getCurrentInstance();
const { sys_user_sex } = proxy.useDict('sys_user_sex');
import { calculateAge, desensitizePhoneNumber } from '@/utils'
import { computed } from 'vue';

const props = defineProps({
  userInfo: {
    type: Object,
    required: true,
    default: () => ({
      avatar: '',
      name: '',
      gender: 0,
      birthday: '',
      selfPhone: '',
      address: ''
    })
  }
})

const userInitials = computed(() => {
  if (props.userInfo.name) {
    return props.userInfo.name.charAt(0).toUpperCase();
  }
  return '';
});

const getGender = (value) => {
  return sys_user_sex.value.find(item => item.value === value+"")?.label || '';
}
</script>

<style scoped>
.avatar {
  margin-left: 20px;
  width: 70px;
  height: 70px;
  border-radius: 50%;
  border: 2px solid white;
}
</style>
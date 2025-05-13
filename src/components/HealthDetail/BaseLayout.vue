<template>
  <el-container class="app-container">
    <el-header style="height: 20px;">
      <div style="display: flex; justify-content: end; align-items: center;">
        <el-text class="text-muted">{{ getString('common.checkupTime') }}：{{ checkTime }}</el-text>
      </div>
    </el-header>

    <el-main>
      <UserInfoCard :user-info="userInfo" style="margin-bottom: 20px;" />
      <slot></slot>
    </el-main>
  </el-container>
</template>

<script setup>
import UserInfoCard from '@/components/UserInfoCard'
import { getString } from '@/language';

defineProps({
  checkTime: {
    type: String,
    default: ''
  },
  userInfo: {
    type: Object,
    default: () => ({})
  }
})
</script>
<template>
  <el-card style="margin-bottom: 20px;">
    <template #header>
      <div class="card-header">
        <span>{{ title }}</span>
      </div>
    </template>
    <el-row :gutter="20">
      <el-col :span="colSpan" v-for="item in indicators" :key="item.name" style="margin-bottom: 20px;">
        <el-card class="text-center">
          <div style="text-align: center;">
            <div class="indicator-name">{{ item.name }}</div>
            <h2 style="margin: 10px 0;">{{ item.value }} {{ item.unit }}</h2>
            <StatusTag 
              :value="item.value"
              :ranges="ranges[item.name]"
              style="margin-left: 10px"/>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </el-card>
</template>

<script setup>
import StatusTag from '@/components/StatusTag'

defineProps({
  title: {
    type: String,
    required: true
  },
  indicators: {
    type: Array,
    required: true
  },
  ranges: {
    type: Object,
    required: true
  },
  colSpan: {
    type: Number,
    default: 6
  }
})
</script>

<style scoped>
.indicator-name {
  font-size: 14px;
  color: #606266;
}
</style>
<template>
  <el-card style="margin-bottom: 20px;">
    <template #header>
      <div class="card-header">
        <span>{{ $t('common.referenceRange') }}</span>
      </div>
    </template>
    <el-table :data="referenceData" border style="width: 100%" :cell-style="{ textAlign: 'center' }">
      <el-table-column prop="index" :label="$t('common.metricName')" width="150">
        <template #default="scope">
          <span style="font-weight: bold">{{ scope.row.index }}</span>
        </template>
      </el-table-column>
      <el-table-column :label="$t('common.referenceRange')" :width="rangeWidth">
        <template #default="scope">
          <el-row justify="space-around" align="middle">
            <el-col :span="8">
              <el-tag type="danger" effect="dark">{{ scope.row.low }}</el-tag>
            </el-col>
            <el-col :span="8">
              <el-tag type="success" effect="dark">{{ scope.row.normal }}</el-tag>
            </el-col>
            <el-col :span="8">
              <el-tag type="danger" effect="dark">{{ scope.row.high }}</el-tag>
            </el-col>
          </el-row>
        </template>
      </el-table-column>
      <el-table-column :label="$t('common.describe')">
        <template #default="scope">
          <el-text type="info">{{ scope.row.description }}</el-text>
        </template>
      </el-table-column>
    </el-table>
    <div style="margin-top: 20px; background-color: var(--el-fill-color-light); padding: 15px; border-radius: 4px;">
      <el-text type="info">
        <el-icon style="vertical-align: middle; margin-right: 8px;"><Warning /></el-icon>
        <span style="font-weight: bold">{{ $t('common.measurementSuggestions') }}：</span>
        {{ measurementAdvice }}
      </el-text>
    </div>
  </el-card>
</template>

<script setup>
import { Warning } from '@element-plus/icons-vue';

defineProps({
  referenceData: {
    type: Array,
    required: true
  },
  measurementAdvice: {
    type: String,
    required: true
  },
  rangeWidth: {
    type: Number,
    default: 400
  }
})
</script>
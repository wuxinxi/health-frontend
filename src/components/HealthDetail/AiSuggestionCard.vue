<template>
  <el-card>
    <template #header>
      <div class="card-header">
        <span>{{ $t('common.aiSuggestion') }}</span>
      </div>
    </template>
    <MarkdownViewer :content="evaluation" />
    <div style="margin-top: 20px;" v-if="suggestions.length > 0">
      <h6>{{ $t('common.suggestionDetail') }}：</h6>
      <el-card shadow="never" v-for="(item, index) in suggestions" :key="index">
        <el-icon><Check /></el-icon>
        {{ item }}
      </el-card>
    </div>
  </el-card>
</template>

<script setup>
import { Check } from '@element-plus/icons-vue'
import MarkdownViewer from '@/components/MarkdownViewer'

defineProps({
  evaluation: {
    type: String,
    required: false,
    default: ''
  },
  suggestions: {
    type: Array,
    required: true
  }
})
</script>
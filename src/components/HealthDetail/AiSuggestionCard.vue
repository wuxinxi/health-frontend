<template>
  <el-card class="ai-card-premium" shadow="never">
    <template #header>
      <div class="card-header">
        <span class="header-title">{{ $t('common.aiSuggestion') }}</span>
      </div>
    </template>
    
    <div class="ai-content-wrapper">
      <MarkdownViewer :content="evaluation" class="markdown-body" :allow-images="allowImages" />
      
      <div class="suggestion-detail" v-if="suggestions.length > 0">
        <div class="detail-label">
          <el-icon><InfoFilled /></el-icon>
          <span>{{ $t('common.suggestionDetail') }}：</span>
        </div>
        <div class="suggestion-list">
          <div v-for="(item, index) in suggestions" :key="index" class="suggestion-item">
            <el-icon class="check-icon"><CircleCheckFilled /></el-icon>
            <span class="item-text">{{ item }}</span>
          </div>
        </div>
      </div>
    </div>
  </el-card>
</template>

<script setup>
import { CircleCheckFilled, InfoFilled } from '@element-plus/icons-vue'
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
  },
  allowImages: {
    type: Boolean,
    default: true
  }
})
</script>

<style scoped lang="scss">
.ai-card-premium {
  border: 1px solid #f1f5f9;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.03);

  :deep(.el-card__header) {
    padding: 16px 20px;
    border-bottom: 1px solid #f1f5f9;
    
    .header-title {
      font-size: 16px; /* Kept font size */
      font-weight: 700;
      color: #1e293b;
      display: flex;
      align-items: center;

      &::before {
        content: '';
        width: 3px;
        height: 16px;
        background: #2b7de9;
        border-radius: 2px;
        margin-right: 10px;
      }
    }
  }

  :deep(.el-card__body) {
    padding: 24px;
  }
}

.ai-content-wrapper {
  .markdown-body {
    color: #475569;
    line-height: 1.6;
  }
}

.suggestion-detail {
  margin-top: 24px;
  padding: 16px;
  background: #f8fafc;
  border-radius: 12px;
  border: 1px solid #f1f5f9;

  .detail-label {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 12px;
    color: #1e293b;
    font-weight: 700;
    font-size: 14px;

    .el-icon {
      color: #2b7de9;
      font-size: 16px;
    }
  }

  .suggestion-list {
    display: flex;
    flex-direction: column;
    gap: 10px;

    .suggestion-item {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      padding: 10px 14px;
      background: #fff;
      border-radius: 8px;
      border: 1px solid #f1f5f9;
      transition: all 0.2s;

      &:hover {
        border-color: #2b7de9;
        transform: translateX(4px);
      }

      .check-icon {
        color: #10b981;
        font-size: 16px;
        margin-top: 2px;
      }

      .item-text {
        font-size: 14px;
        color: #475569;
        line-height: 1.5;
      }
    }
  }
}
</style>

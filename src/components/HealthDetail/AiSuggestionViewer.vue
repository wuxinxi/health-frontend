<template>
  <div class="ai-suggestion-block">
    <span class="label" v-if="showTitle">{{ $t('common.aiSuggestion') }}：</span>
    <div class="value scrollable">
      <el-icon class="expand-icon" @click="showAiSuggestionDialog = true" v-if="expand"><ZoomIn /></el-icon>
      <MarkdownViewer :content="aiSuggestion" :max-lines="maxLines" :allow-images="allowImages"/>
    </div>
  </div>

  <el-dialog
    v-model="showAiSuggestionDialog"
    width="60%"
    destroy-on-close
    class="ai-suggestion-dialog"
  >
    <template #header>
      <div class="dialog-header">
        <span class="title">{{ dialogTitle }}</span>
      </div>
    </template>
    <div class="dialog-content">
      <MarkdownViewer :content="aiSuggestion" :max-lines="maxLines" :allow-images="allowImages"/>
    </div>
  </el-dialog>

</template>

<script setup>
import MarkdownViewer from '@/components/MarkdownViewer/index.vue';
import i18n from '@/language';
import { ZoomIn } from '@element-plus/icons-vue';
import { ElDialog, ElIcon } from 'element-plus';
import { onMounted, ref } from 'vue';

const props = defineProps({
  aiSuggestion: {
    type: String,
    default: '',
  },
  maxHeight: {
    type: String,
    default: '200px', // 默认值
  },
  showTitle: {
    type: Boolean,
    default: true,
  },
  dialogTitle: {
    type: String,
    default: i18n.global.t('common.aiSuggestion'),
  },
  maxLines: {
    type: Number,
    default: 5
  },
  allowImages: {
    type: Boolean,
    default: true
  }
});

const showAiSuggestionDialog = ref(false);
const expand = ref(true);

onMounted(() => {
  if(props.aiSuggestion.length < 100){
    expand.value = false;
  }
})

</script>

<style scoped>
.ai-suggestion-block {
  margin-bottom: 24px;
}

.ai-suggestion-block .label {
  color: #1a1a1a;
  font-weight: 600;
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 15px;
}

/* 蓝色渐变装饰条 */
.ai-suggestion-block .label::before {
  content: '';
  width: 4px;
  height: 16px;
  background: linear-gradient(180deg, #409eff 0%, #79bbff 100%);
  border-radius: 2px;
}

.ai-suggestion-block .value {
  padding: 0px 20px;
  background: #f6ffed; /* 浅绿色调 */
  border: 1px solid #d9f7be; /* 精致边框 */
  border-radius: 12px;
  max-height: v-bind(maxHeight);
  overflow-y: auto;
  line-height: 1.8;
  color: #262626;
  position: relative;
  transition: all 0.3s ease;
}

.ai-suggestion-block .value:hover {
  box-shadow: 0 4px 12px rgba(82, 196, 26, 0.1);
}

.ai-suggestion-block .value .expand-icon {
  position: sticky;
  top: 12px;
  float: right;
  cursor: pointer;
  font-size: 24px;
  color: #52c41a;
  background-color: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(4px);
  border-radius: 50%;
  padding: 4px;
  transition: all 0.3s ease;
  z-index: 10;
  margin-left: 10px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
}


.ai-suggestion-block .value .expand-icon:hover {
  transform: scale(1.1);
  color: #389e0d;
  background-color: #fff;
}

/* 弹窗样式优化 */
:deep(.ai-suggestion-dialog) {
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 12px 48px rgba(0, 0, 0, 0.15);
}

:deep(.ai-suggestion-dialog .el-dialog__header) {
  padding: 20px 24px;
  margin-right: 0;
  border-bottom: 1px solid #f0f0f0;
}

.dialog-header {
  display: flex;
  align-items: center;
  gap: 12px;
}

.dialog-header .title {
  font-size: 18px;
  font-weight: 700;
  color: #1a1a1a;
  display: flex;
  align-items: center;
}

.dialog-header .title::before {
  content: '';
  width: 4px;
  height: 18px;
  background: linear-gradient(180deg, #409eff 0%, #79bbff 100%);
  border-radius: 2px;
  margin-right: 12px;
}

:deep(.ai-suggestion-dialog .el-dialog__body) {
  padding: 0;
}

.dialog-content {
  padding: 10px 24px;
  background: #f6ffed; /* 医生笔记浅绿色 */
  min-height: 200px;
  max-height: 65vh;
  overflow-y: auto;
  line-height: 1.8;
  color: #262626;
  font-size: 15px;
}
</style>

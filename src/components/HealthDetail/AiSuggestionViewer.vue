<template>
  <div class="ai-suggestion-block">
    <span class="label" v-if="showTitle">{{ $t('common.aiSuggestion') }}：</span>
    <div class="value scrollable">
      <el-icon class="expand-icon" @click="showAiSuggestionDialog = true" v-if="expand"><ZoomIn /></el-icon>
      <MarkdownViewer :content="aiSuggestion" :max-lines="maxLines"/>
    </div>
  </div>

  <el-dialog
    v-model="showAiSuggestionDialog"
    :title= "dialogTitle"
    width="60%"
    destroy-on-close
  >
    <MarkdownViewer :content="aiSuggestion" :max-lines="maxLines"/>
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
  /* margin-top: 20px; */
  margin-bottom: 20px;
}

.ai-suggestion-block .label {
  color: #606266;
  font-weight: bold;
  margin-bottom: 10px;
  display: block;
}

.ai-suggestion-block .value {
  padding: 0px 10px;
  background: #f5f7fa;
  border-radius: 8px;
  max-height: v-bind(maxHeight);
  overflow-y: auto;
  line-height: 1.8;
  color: #303133;
  box-shadow: inset 0 1px 3px rgba(0,0,0,0.05);
  position: relative; /* Added for positioning the icon */
}

.ai-suggestion-block .value .expand-icon {
  position: sticky;
  top: 10px; /* Adjust as needed */
  float: right;
  cursor: pointer;
  font-size: 28px;
  color: #409EFF; /* El-icon primary color */
  background-color: #fff;
  border-radius: 50%;
  padding: 5px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  transition: all 0.3s ease;
  z-index: 1; /* Ensure it's above the content */
  margin-left: 10px; /* Add some space to the left of the icon */
}

.ai-suggestion-block .value .expand-icon:hover {
  transform: scale(1.1);
  color: #66b1ff;
}

</style>
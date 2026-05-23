<template>
  <div class="markdown-wrapper">
    <div 
      ref="contentRef"
      class="markdown-content-wrapper"
      :class="{ 'truncated': !isExpanded && maxLines > 0 }"
      :style="contentStyle"
    >
      <Markdown 
        :source="displayContent"
        v-if="displayContent"
        :options="{
          html: true,
          linkify: true,
          typographer: true,
          breaks: true
        }"
        class="markdown-content"
      />
    </div>
    <div
      v-if="showToggle && maxLines > 0 && displayContent && displayContent.length > (isMobile ? 15 : 100)"
      class="markdown-toggle"
      @click="toggleExpand"
    >
      {{ isExpanded ? i18n.global.t('common.collapse') : i18n.global.t('common.expand') }}
    </div>
  </div>
</template>

<script setup>
import i18n from '@/language'
import { isMobileDevice } from '@/utils'
import { computed, ref } from 'vue'
import Markdown from 'vue3-markdown-it'

const props = defineProps({
  content: {
    type: String,
    required: false,
    default: ''
  },
  maxLines: {
    type: Number,
    default: 5
  },
  maskColor: {
    type: String,
    default: 'white'
  },
  showToggle: {
    type: Boolean,
    default: true
  },
  allowImages: {
    type: Boolean,
    default: true
  }
})
const isMobile = ref(false);
const isExpanded = ref(false)
const contentRef = ref(null)
const fullHeight = ref(0)
const scrollPosition = ref(0)

const contentStyle = computed(() => {
  if (props.maxLines <= 0) {
    return {}
  }
  
  if (isExpanded.value) {
    return { maxHeight: `${fullHeight.value}px` }
  } else {
    return { 
      maxHeight: `${props.maxLines * 1.6}em`,
      '--mask-color': props.maskColor
    }
  }
})

const displayContent = computed(() => {
  if (props.allowImages) {
    return props.content
  }
  return stripMarkdownImages(props.content)
})

function stripMarkdownImages(content = '') {
  return content
    .replace(/<img\b[^>]*>/gi, '')
    .replace(/!\[[^\]]*]\([^)]*\)/g, '')
    .replace(/!\[[^\]]*]\[[^\]]*]/g, '')
    .replace(/^[ \t]*\[[^\]]+]:[ \t]*(?:https?:)?\/\/\S+\.(?:png|jpe?g|gif|webp|bmp|svg)(?:\?\S*)?[^\n]*$/gim, '')
    .replace(/^[ \t>]*(?:[-*+]\s*)?(?:https?:)?\/\/\S+\.(?:png|jpe?g|gif|webp|bmp|svg)(?:\?\S*)?[ \t]*$/gim, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

const toggleExpand = async () => {
  if (!isExpanded.value && contentRef.value) {
    // 展开时，记录当前滚动位置
    scrollPosition.value = window.scrollY || window.pageYOffset
    
    // 展开时，先获取完整高度
    const wrapper = contentRef.value
    const content = wrapper.querySelector('.markdown-content')
    if (content) {
      // 获取内容的完整高度，并添加缓冲空间确保内容完全显示
      const computedStyle = window.getComputedStyle(content)
      const paddingTop = parseFloat(computedStyle.paddingTop)
      const paddingBottom = parseFloat(computedStyle.paddingBottom)
      const marginTop = parseFloat(computedStyle.marginTop)
      const marginBottom = parseFloat(computedStyle.marginBottom)
      
      fullHeight.value = content.scrollHeight + paddingTop + paddingBottom + marginTop + marginBottom + 20
    }
  } else {
    window.scrollTo({ top: scrollPosition.value })
    // 收起时，延迟滚动回原位置，等待动画完成
    // setTimeout(() => {
    //   window.scrollTo({
    //     top: scrollPosition.value,
    //     behavior: 'smooth'
    //   })
    // }, 300) // 等待动画完成
  }
  
  isExpanded.value = !isExpanded.value
}

onMounted(() => {
  isMobile.value = isMobileDevice();
})

</script>

<style>
.markdown-wrapper {
  position: relative;
}

.markdown-content-wrapper {
  transition: max-height 0.3s ease-in-out;
  overflow: hidden;
}

.markdown-content-wrapper.truncated {
  position: relative;
}

.markdown-content-wrapper.truncated::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 2em;
  background: linear-gradient(transparent, var(--mask-color, white));
  pointer-events: none;
}

.markdown-content {
  line-height: 1.6;
  word-break: break-word;
}

.markdown-content h1,
.markdown-content h2 {
  border-bottom: 1px solid #eee;
  padding-bottom: 0.3em;
}

/* 添加表格样式 */
.markdown-content table {
  border-collapse: collapse;
  width: 100%;
  margin: 16px 0;
  font-size: 14px;
}

.markdown-content th,
.markdown-content td {
  border: 1px solid #ddd;
  padding: 8px 12px;
  text-align: left;
}

.markdown-content th {
  background-color: #f6f8fa;
  font-weight: 600;
  border-bottom: 2px solid #ddd;
}

.markdown-content tr:nth-child(even) {
  background-color: #f9f9f9;
}

.markdown-content tr:hover {
  background-color: #f5f5f5;
}

.markdown-content pre {
  background-color: #f6f8fa;
  padding: 16px;
  border-radius: 6px;
}

.markdown-toggle {
  color: #409eff;
  font-size: 14px;
  margin-top: 8px;
  cursor: pointer;
  user-select: none;
  text-align: center;
  padding: 4px 0;
  transition: color 0.2s ease;
}

.markdown-toggle:hover {
  color: #66b1ff;
}
</style>

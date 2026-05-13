<template>
  <div class="think-content">
    <div ref="scrollerRef" class="think-content__scroller">
      <Markdown
        v-if="content"
        :source="content"
        :options="{ html: true, linkify: true, typographer: true, breaks: true }"
        class="think-markdown"
      />
    </div>
    <div v-if="content" class="think-content__mask"></div>
  </div>
</template>

<script setup>
import Markdown from 'vue3-markdown-it'
import { onMounted, ref, watch, nextTick } from 'vue'

const props = defineProps({
  content: { type: String, default: '' }
})

const scrollerRef = ref(null)

function scrollToBottom() {
  const el = scrollerRef.value
  if (!el) return
  el.scrollTop = el.scrollHeight
}

async function scheduleScrollToBottom() {
  await nextTick()
  scrollToBottom()
  requestAnimationFrame(scrollToBottom)
}

watch(() => props.content, scheduleScrollToBottom, { immediate: true })

onMounted(() => {
  scheduleScrollToBottom()
})
</script>

<style scoped>
.think-content {
  height: 5.1em;
  overflow: hidden;
  position: relative;
  font-size: 14px;
  line-height: 1.7;
  color: #5f5a72;
  letter-spacing: 0.01em;
}

.think-content__scroller {
  height: 100%;
  overflow: hidden;
}

.think-content__mask {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 1;
  height: 2.4em;
  pointer-events: none;
  background: linear-gradient(
    to bottom,
    rgba(245, 243, 255, 0),
    var(--think-mask, #f5f3ff) 78%
  );
}

.think-markdown {
  font-size: inherit;
  line-height: inherit;
  color: inherit;
}

.think-markdown :deep(p) {
  margin: 0 0 0.45em;
}

.think-markdown :deep(p:last-child) {
  margin-bottom: 0;
}

.think-markdown :deep(strong) {
  color: #4c3f72;
  font-weight: 600;
}

.think-markdown :deep(ul),
.think-markdown :deep(ol) {
  margin: 0.25em 0 0.45em;
  padding-left: 1.35em;
}

.think-markdown :deep(li) {
  margin: 0.15em 0;
}
</style>

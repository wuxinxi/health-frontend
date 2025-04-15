<template>
  <Markdown 
    :source="content"
    v-if="content"
    :options="{
      html: true,
      linkify: true,
      typographer: true,
      breaks: true
    }"
    class="markdown-content"
  />
</template>

<script setup>
import Markdown from 'vue3-markdown-it'

defineProps({
  content: {
    type: String,
    required: false,
    default: ''
  }
})
</script>

<style>
.markdown-content {
  line-height: 1.6;
}
.markdown-content h1,
.markdown-content h2 {
  border-bottom: 1px solid #eee;
  padding-bottom: 0.3em;
}
.markdown-content pre {
  background-color: #f6f8fa;
  padding: 16px;
  border-radius: 6px;
}
</style>
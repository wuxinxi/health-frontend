<template>
  <div class="json-tree-root" v-if="parsedData !== undefined">
    <json-node :data="parsedData" :is-root="true" />
  </div>
  <div v-else class="json-tree-fallback">{{ raw }}</div>
</template>

<script setup>
import { computed } from 'vue';
import JsonNode from './JsonNode.vue';

const props = defineProps({
  data: { type: [String, Object, Array], default: '' },
});

const raw = computed(() => (typeof props.data === 'string' ? props.data : JSON.stringify(props.data)));

const parsedData = computed(() => {
  if (!props.data) return undefined;
  try {
    return typeof props.data === 'string' ? JSON.parse(props.data) : props.data;
  } catch {
    return undefined;
  }
});
</script>

<style scoped>
.json-tree-root {
  font-family: 'Menlo', 'Monaco', 'Consolas', 'Courier New', monospace;
  font-size: 13px;
  line-height: 1.7;
  background: #fafafa;
  border: 1px solid #e8e8e8;
  border-radius: 6px;
  padding: 12px 16px;
  max-height: 420px;
  overflow: auto;
  width: 100%;
  color: #333;
}
.json-tree-fallback {
  color: #999;
  font-size: 13px;
  word-break: break-all;
}
</style>

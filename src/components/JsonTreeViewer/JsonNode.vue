<template>
  <div class="jt-node">
    <!-- Object -->
    <template v-if="isObject">
      <span v-if="!isRoot" class="jt-toggle" @click="toggle">
        <el-icon :class="{ 'jt-rotated': expanded }"><CaretRight /></el-icon>
      </span>
      <span class="jt-bracket">{</span>
      <span v-if="!expanded && !isRoot" class="jt-ellipsis" @click="toggle">...}</span>
      <span v-if="!expanded && !isRoot" class="jt-count">{{ Object.keys(data).length }} 项</span>
      <div v-show="expanded || isRoot" class="jt-children">
        <div v-for="(val, key, idx) in data" :key="key" class="jt-entry">
          <span class="jt-key">{{ key }}</span>
          <span class="jt-colon">: </span>
          <json-node :data="val" />
          <span v-if="idx < Object.keys(data).length - 1" class="jt-comma">,</span>
        </div>
      </div>
      <span v-show="expanded || isRoot" class="jt-bracket">}</span>
    </template>

    <!-- Array -->
    <template v-else-if="isArray">
      <span class="jt-toggle" @click="toggle">
        <el-icon :class="{ 'jt-rotated': expanded }"><CaretRight /></el-icon>
      </span>
      <span class="jt-bracket">[</span>
      <span v-if="!expanded" class="jt-ellipsis" @click="toggle">...]</span>
      <span v-if="!expanded" class="jt-count">{{ data.length }} 项</span>
      <div v-show="expanded" class="jt-children">
        <div v-for="(val, idx) in data" :key="idx" class="jt-entry">
          <span class="jt-index">{{ idx }}</span>
          <span class="jt-colon">: </span>
          <json-node :data="val" />
          <span v-if="idx < data.length - 1" class="jt-comma">,</span>
        </div>
      </div>
      <span v-show="expanded" class="jt-bracket">]</span>
    </template>

    <!-- String -->
    <template v-else-if="isString">
      <span class="jt-string" :title="data">"{{ displayValue }}"</span>
    </template>

    <!-- Number -->
    <template v-else-if="isNumber">
      <span class="jt-number">{{ data }}</span>
    </template>

    <!-- Boolean -->
    <template v-else-if="isBoolean">
      <span class="jt-boolean">{{ data }}</span>
    </template>

    <!-- Null -->
    <template v-else-if="data === null">
      <span class="jt-null">null</span>
    </template>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { CaretRight } from '@element-plus/icons-vue';

const props = defineProps({
  data: { type: [String, Number, Boolean, Object, Array, null], default: null },
  isRoot: { type: Boolean, default: false },
});

const expanded = ref(props.isRoot);

const isObject = computed(() => props.data !== null && typeof props.data === 'object' && !Array.isArray(props.data));
const isArray = computed(() => Array.isArray(props.data));
const isString = computed(() => typeof props.data === 'string');
const isNumber = computed(() => typeof props.data === 'number');
const isBoolean = computed(() => typeof props.data === 'boolean');

const displayValue = computed(() => {
  if (typeof props.data === 'string' && props.data.length > 80) {
    return props.data.slice(0, 80) + '…';
  }
  return props.data;
});

function toggle() {
  expanded.value = !expanded.value;
}
</script>

<style scoped>
.jt-node {
  display: inline;
}
.jt-toggle {
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  width: 14px;
  height: 14px;
  color: #999;
  transition: transform 0.15s;
  vertical-align: middle;
  margin-right: 2px;
}
.jt-toggle :deep(.el-icon) {
  font-size: 12px;
  transition: transform 0.2s ease;
}
.jt-toggle :deep(.jt-rotated) {
  transform: rotate(90deg);
}
.jt-children {
  padding-left: 20px;
  border-left: 1px dashed #ddd;
  margin-left: 6px;
}
.jt-entry {
  display: block;
  padding: 1px 0;
}
.jt-key {
  color: #8b5cf6;
  font-weight: 500;
}
.jt-index {
  color: #9ca3af;
}
.jt-colon {
  color: #999;
}
.jt-comma {
  color: #999;
}
.jt-bracket {
  color: #999;
  font-weight: 600;
}
.jt-ellipsis {
  color: #ccc;
  cursor: pointer;
  margin: 0 2px;
}
.jt-ellipsis:hover {
  color: #8b5cf6;
}
.jt-count {
  color: #c0c4cc;
  font-size: 11px;
  margin-left: 4px;
  font-style: italic;
}
.jt-string {
  color: #16a34a;
}
.jt-number {
  color: #ea580c;
  font-weight: 500;
}
.jt-boolean {
  color: #2563eb;
  font-weight: 500;
}
.jt-null {
  color: #9ca3af;
  font-style: italic;
}
</style>

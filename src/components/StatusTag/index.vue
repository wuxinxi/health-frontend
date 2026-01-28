<template>
  <el-tag :type="tagType" :effect="effect">{{ label }}</el-tag>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  value: {
    type: [Number, String],
    required: true
  },
  ranges: {
    type: Object,
    default: () => ({
      low: -Infinity,
      high: Infinity,
      normal: [0, 100]
    })
  },
  labels: {
    type: Object,
    default: () => ({
      low: '低',
      normal: '正常',
      high: '高',
      positive: '正常',
      negative: '异常'
    })
  },
  effect: {
    type: String,
    default: 'light'
  }
})

const tagType = computed(() => {
  //判断是否为数值
  if (typeof props.ranges.normal === 'string') {
      return props.value === props.ranges.normal ? 'success' : 'danger'
    }
  const val = Number(props.value)
  if (val < props.ranges.normal[0]) return 'danger'
  if (val > props.ranges.normal[1]) return 'danger'
  return 'success'
})

const label = computed(() => {
  // 当 normal 是状态字符串时
  if (typeof props.ranges.normal === 'string') {
    return props.value === props.ranges.normal 
      ? props.labels.positive 
      : props.labels.negative
  }
  const val = Number(props.value)
  if (val < props.ranges.normal[0]) return props.labels.low
  if (val > props.ranges.normal[1]) return props.labels.high
  return props.labels.normal
})
</script>

<style scoped lang="scss">
:deep(.el-tag) {
  -webkit-print-color-adjust: exact !important;
  print-color-adjust: exact !important;

  @media print {
    &.el-tag--success {
      background-color: #f0f9eb !important;
      color: #67c23a !important;
      border-color: #e1f3d8 !important;
    }
    &.el-tag--danger {
      background-color: #fef0f0 !important;
      color: #f56c6c !important;
      border-color: #fde2e2 !important;
    }
  }
}
</style>
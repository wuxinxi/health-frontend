<template>
  <span ref="countRef">{{ displayValue }}</span>
</template>

<script setup>
import { ref, onMounted, watch, computed } from 'vue';
import { CountUp } from 'countup.js';

const props = defineProps({
  startVal: {
    type: Number,
    default: 0
  },
  endVal: {
    type: Number,
    required: true
  },
  duration: {
    type: Number,
    default: 2
  },
  decimals: {
    type: Number,
    default: 0
  },
  prefix: {
    type: String,
    default: ''
  },
  suffix: {
    type: String,
    default: ''
  },
  separator: {
    type: String,
    default: ','
  },
  decimal: {
    type: String,
    default: '.'
  },
  useEasing: {
    type: Boolean,
    default: true
  },
  useGrouping: {
    type: Boolean,
    default: true
  }
});

const countRef = ref(null);
const countUp = ref(null);
const displayValue = ref(props.startVal);

// 计算选项
const options = computed(() => ({
  startVal: props.startVal,
  decimalPlaces: props.decimals,
  duration: props.duration,
  useEasing: props.useEasing,
  useGrouping: props.useGrouping,
  separator: props.separator,
  decimal: props.decimal,
  prefix: props.prefix,
  suffix: props.suffix
}));

// 初始化CountUp实例
const initCountUp = () => {
  if (countRef.value) {
    countUp.value = new CountUp(
      countRef.value,
      props.endVal,
      options.value
    );
    
    if (!countUp.value.error) {
      countUp.value.start();
    } else {
      console.error(countUp.value.error);
      // 如果初始化失败，直接显示最终值
      displayValue.value = props.endVal;
    }
  }
};

// 更新CountUp实例
const updateCountUp = () => {
  if (countUp.value) {
    countUp.value.update(props.endVal);
  } else {
    initCountUp();
  }
};

// 监听endVal变化
watch(() => props.endVal, (newVal) => {
  if (countUp.value) {
    countUp.value.update(newVal);
  }
}, { deep: true });

onMounted(() => {
  initCountUp();
});
</script>
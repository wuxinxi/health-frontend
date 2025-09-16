<template>
  <div
    id="echarts"
    ref="chartRef"
    :style="echartsStyle"></div>
</template>

<script setup name="ECharts">
import { useDebounceFn } from '@vueuse/core'
import {
  computed,
  markRaw,
  nextTick,
  onActivated,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'
import echarts from './config'

// JavaScript 中通过 defineProps 直接配置默认值（无需 withDefaults）
const props = defineProps({
  option: {
    type: Object,
    required: true, // 必传属性，无默认值
  },
  renderer: {
    type: String,
    default: 'canvas', // 直接在属性配置中指定默认值
    validator: (value) => ['canvas', 'svg'].includes(value), // 保留值校验
  },
  resize: {
    type: Boolean,
    default: true, // 布尔类型默认值
  },
  theme: {
    type: [Object, String],
    default: null, // 默认值为 null
  },
  width: {
    type: [Number, String],
    default: null, // 尺寸默认值为 null（后续通过 computed 处理为 100%）
  },
  height: {
    type: [Number, String],
    default: null,
  },
  onClick: {
    type: Function,
    default: null, // 事件回调默认值为 null
  },
})

// 计算图表样式（逻辑与原代码一致）
const echartsStyle = computed(() => {
  return props.width || props.height
    ? {
        height: typeof props.height === 'number' ? props.height + 'px' : props.height,
        width: typeof props.width === 'number' ? props.width + 'px' : props.width,
      }
    : { height: '100%', width: '100%' }
})

// 图表相关引用和实例
const chartRef = ref()
const chartInstance = ref()

// 绘制图表
const draw = () => {
  if (chartInstance.value) {
    chartInstance.value.setOption(props.option, { notMerge: true })
  }
}

// 监听属性变化，重新绘制图表（深度监听对象类型的 props.option）
watch(
  props,
  () => {
    draw()
  },
  { deep: true }
)

// 处理图表点击事件
const handleClick = (event) => {
  props.onClick && props.onClick(event)
}

// 初始化图表实例
const init = () => {
  if (!chartRef.value) return
  // 尝试从 DOM 中获取已存在的图表实例（避免重复初始化）
  chartInstance.value = echarts.getInstanceByDom(chartRef.value)

  if (!chartInstance.value) {
    // 初始化新图表实例，用 markRaw 避免 Vue 响应式代理（优化性能）
    chartInstance.value = markRaw(
      echarts.init(chartRef.value, props.theme, {
        renderer: props.renderer,
      })
    )
    // 绑定点击事件
    chartInstance.value.on('click', handleClick)
    // 首次绘制图表
    draw()
  }
}

// 图表尺寸调整函数
const resize = () => {
  if (chartInstance.value && props.resize) {
    chartInstance.value.resize({ animation: { duration: 300 } })
  }
}

// 防抖处理 resize 事件（避免窗口频繁变化导致多次触发）
const debouncedResize = useDebounceFn(resize, 300, { maxWait: 800 })

// 响应式布局相关状态（用于监听布局变化触发 resize）
const maximize = ref(false)
const isCollapse = ref(false)
const tabs = ref(false)
const footer = ref(false)

// 监听布局状态变化，触发防抖后的 resize
watch(
  () => [maximize.value, isCollapse.value, tabs.value, footer.value],
  () => {
    debouncedResize()
  },
  { deep: true }
)

// 组件生命周期钩子
onMounted(() => {
  // 等待 DOM 渲染完成后初始化图表
  nextTick(() => init())
  // 监听窗口 resize 事件
  window.addEventListener('resize', debouncedResize)
})

// 组件激活时（如 KeepAlive 缓存后恢复）重新调整尺寸
onActivated(() => {
  if (chartInstance.value) {
    chartInstance.value.resize()
  }
})

// 组件卸载前清理资源（避免内存泄漏）
onBeforeUnmount(() => {
  // 销毁图表实例
  chartInstance.value?.dispose()
  // 移除窗口 resize 事件监听
  window.removeEventListener('resize', debouncedResize)
})

// 暴露组件方法给父组件调用
defineExpose({
  getInstance: () => chartInstance.value, // 获取图表实例
  resize, // 手动触发尺寸调整
  draw, // 手动触发图表重绘
})
</script>
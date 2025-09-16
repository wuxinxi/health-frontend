<template>
  <div class="actual-total">
    <div class="expect-total">总设备数<i> {{ deviceCount }} </i>台</div>
  </div>
  <div class="echarts">
    <ECharts
      :option="option"
      :resize="false"
    />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import ECharts from '../echarts/index.vue'

const props = defineProps({
  deviceTypeData: {
    type: Array,
    default: () => [
      { value: 0, name: '便携式健康一体机' },
      { value: 0, name: '分体式健康一体机' },
      { value: 0, name: '健康小站' },
      { value: 0, name: '健康小屋' },
      { value: 0, name: '血压计' },
      { value: 0, name: '血糖仪' },
      { value: 0, name: '云手表' },
    ],
  },
  deviceCount: {
    type: Number,
    default: 0,
  },
})

const deviceTypeData = computed(() =>
  props.deviceTypeData.filter((item) => item.value > 0)
)
const option = computed(() => ({
  title: {
    text: '',
    left: 'center',
    textStyle: { color: '#fff' },
  },
  tooltip: {
    trigger: 'item',
  },
  legend: {
    show: true,
    top: 0,
    textStyle: { color: '#fff' },
  },
  series: [
    {
      name: '设备类型',
      type: 'pie',
      radius: ['20%', '50%'],
      center: ['50%', '50%'],
      roseType: 'area',
      data: deviceTypeData.value,
      label: {
        show: true,
        color: '#fff',
        fontSize: 12,
        formatter: (params) =>
          `{wrap|${params.name}} \n {value|${params.value}} 台`,
        rich: {
          wrap: {
            width: 60, // 文本容器宽度（根据需求调整，如 80px）
            align: 'center', // 文本居中对齐
            lineHeight: 16, // 行高（避免换行后上下文本太挤）
          },
        },
        distance: 15, // 增加 label 与饼图的距离，预留换行空间
      },
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: 'rgba(0, 0, 0, 0.5)',
        },
      },
    },
  ],
}));

</script>

<style lang="scss" scoped>
.echarts {
  width: 100%;
  height: 100%;
}
.actual-total {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  height: 20px;
  margin-top: 10px;
  margin-right: 4px;

  .expect-total {
    position: absolute;
    top: -30px;
    right: 5px;
    font-size: 16px;
    color: #ffffff;
    i {
      font-style: normal;
      font-style: oblique;
      color: #ff8100;
    }
  }
}
</style>

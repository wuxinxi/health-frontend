<template>
  <!-- 30天体检趋势图 -->
  <div class="echarts">
    <ECharts :option="option" :resize="false" />
  </div>
</template>

<script setup>
import dayjs from "dayjs";
import { computed } from "vue";
import ECharts from "../echarts/index.vue";

const props = defineProps({
  data: {
    type: Array,
    default: () => [],
  },
});

// X轴标签（根据传入数据，按顺序展示）
const xLabels = computed(() =>
  (Array.isArray(props.data) ? props.data : []).map(item =>
    item && item.checkupDay ? dayjs(item.checkupDay).format("MM/DD") : ""
  )
);
// 根据传入数据生成序列值（与x轴一一对应，不补零）
const seriesData = computed(() =>
  (Array.isArray(props.data) ? props.data : []).map(item =>
    Number(item?.dailyCheckupCount) || 0
  )
);

// ECharts 配置（响应 props.data 变化）
const option = computed(() => ({
  tooltip: {
    trigger: "axis",
    confine: true,
    formatter: params => {
      const tipData = params[0];
      return `<div class="line-chart-bg">
                <span>${tipData.name} <i>${tipData.value}</i> 人次</span>
              </div>`;
    },
    backgroundColor: "transparent",
    borderColor: "transparent",
    axisPointer: { lineStyle: { type: "dashed" }, snap: true },
    extraCssText: "box-shadow: none;padding:0"
  },
  grid: { top: "15%", left: "5%", right: "5%", bottom: "15%" },
  xAxis: [
    {
      type: "category",
      boundaryGap: false,
      axisLine: {
        show: true,
        symbol: ["none", "arrow"],
        symbolOffset: [0, 30],
        lineStyle: {
          color: "#233653",
          shadowOffsetX: 20,
          shadowColor: "#233653"
        }
      },
      axisLabel: {
        color: "#7ec7ff",
        padding: 0,
        fontSize: 12,
        formatter: val => val
      },
      splitLine: { show: false, lineStyle: { color: "#192a44" } },
      axisTick: { show: false },
      data: xLabels.value
    }
  ],
  yAxis: [
    {
      name: "(体检数)",
      nameTextStyle: { color: "#7ec7ff", fontSize: 12, padding: [0, 30, -4, 0] },
      minInterval: 1,
      splitLine: { show: false, lineStyle: { color: "#192a44" } },
      axisLine: { show: true, lineStyle: { color: "#233653" } },
      axisLabel: {
        show: true,
        color: "#7ec7ff",
        padding: 0,
        formatter: value => {
          if (Number(value) >= 10000) {
            return Number(value) / 10000;
          }
          return value;
        }
      },
      axisTick: { show: false }
    }
  ],
  series: [
    {
      name: "体检数",
      type: "line",
      symbol: "circle",
      showSymbol: false,
      smooth: true,
      lineStyle: { width: 1, color: "#707070", borderColor: "#707070" },
      itemStyle: {
        color: "#F5B348",
        shadowColor: "rgba(245, 179, 72, 0.3)",
        shadowBlur: 3
      },
      emphasis: { scale: true },
      areaStyle: {
        color: {
          type: "linear",
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            { offset: 0, color: "#846B38" },
            { offset: 0.5, color: "#403E47" },
            { offset: 1, color: "#11144E" }
          ],
          global: false
        },
        shadowColor: "rgba(255, 199, 37, 0)",
        shadowBlur: 20
      },
      data: seriesData.value
    }
  ]
}));
</script>

<style lang="scss" scoped>
.echarts {
  width: 100%;
  height: 100%;
  :deep(.line-chart-bg) {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    width: 180px;
    height: 60px;
    padding-left: 20px;
    background: url("../images/line-bg.png") no-repeat;
    background-size: 100% 100%;
    span {
      font-size: 12px;
      color: rgb(255 255 255 / 80%);
      i {
        font-style: normal;
        color: #f5b348;
      }
    }
  }
}
</style>
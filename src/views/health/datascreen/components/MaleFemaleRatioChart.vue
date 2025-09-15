<template>
  <!-- 男女比例 -->
  <div class="ratio-main">
    <div class="ratio-header">
      <div class="man">
        <span>男士</span>
        <img src="../images/man.png" alt="" />
      </div>
      <div class="woman">
        <span>女士</span>
        <img src="../images/woman.png" alt="" />
      </div>
    </div>
    <!-- echarts -->
    <div class="echarts">
      <ECharts :option="option" :resize="false" />
    </div>
  </div>
</template>

<script setup>
import ECharts from "../echarts/index.vue";

// 1. 男女比例数据（移除ChartProp接口，直接定义对象）
let data = {
  man: 0.6,
  woman: 0.4
};

// 2. ECharts核心配置项（移除ECOption类型，简化函数逻辑）
const option = {
  xAxis: {
    type: "value",
    show: false
  },
  grid: {
    left: 0,
    top: "30px",
    bottom: 0,
    right: 0
  },
  yAxis: [
    {
      type: "category",
      position: "left",
      data: ["男生"],
      axisTick: { show: false },
      axisLine: { show: false },
      axisLabel: { show: false }
    },
    {
      type: "category",
      position: "right",
      data: ["女士"],
      axisTick: { show: false },
      axisLine: { show: false },
      axisLabel: {
        show: false,
        padding: [0, 0, 40, -60],
        fontSize: 12,
        lineHeight: 60,
        color: "rgba(255, 255, 255, 0.9)",
        // 简化百分比计算（直接使用data.woman）
        formatter: "{value}" + data.woman * 100 + "%",
        rich: {
          a: {
            color: "transparent",
            lineHeight: 30,
            fontFamily: "digital",
            fontSize: 12
          }
        }
      }
    }
  ],
  series: [
    {
      type: "bar",
      barWidth: 20,
      data: [data.man], // 直接传递男士比例数据
      z: 20,
      itemStyle: {
        borderRadius: 10,
        color: "#007AFE"
      },
      label: {
        show: true,
        color: "#E7E8ED",
        position: "insideLeft",
        offset: [0, -20],
        fontSize: 12,
        // 简化formatter函数（直接访问data.man）
        formatter: () => {
          return `男士 ${data.man * 100}%`;
        }
      }
    },
    {
      type: "bar",
      barWidth: 20,
      data: [1], // 基准值，用于显示女士比例的背景
      barGap: "-100%",
      itemStyle: {
        borderRadius: 10,
        color: "#FF4B7A"
      },
      label: {
        show: true,
        color: "#E7E8ED",
        position: "insideRight",
        offset: [0, -20],
        fontSize: 12,
        // 简化formatter函数（直接访问data.woman）
        formatter: () => {
          return `女士 ${data.woman * 100}%`;
        }
      }
    }
  ]
};
</script>

<style lang="scss" scoped>
.ratio-main {
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  padding: 40px 65px;
  .ratio-header {
    display: flex;
    justify-content: space-between;
    width: 100%;
    height: 115px;
    .man,
    .woman {
      display: flex;
      flex-direction: column;
      align-items: center;
      width: 110px;
      height: 115px;
      background: url("../images/man-bg.png") no-repeat;
      background-size: 100% 100%;
      img {
        width: 60px;
        height: 60px;
        margin-top: 20px;
      }
      span {
        margin-top: 2px;
        font-size: 13px;
        color: #ffffff;
      }
    }
    .woman {
      background: url("../images/woman-bg.png") no-repeat;
    }
  }
  .echarts {
    width: 100%;
    height: calc(100% - 115px);
  }
}
</style>
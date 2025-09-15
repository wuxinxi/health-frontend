<template>
  <!-- 平台来源 -->
  <div class="echarts">
    <ECharts :option="option" :resize="false" />
  </div>
</template>

<script setup>
import ECharts from "../echarts/index.vue";

// 1. 平台来源数据（移除ChartProp接口，直接定义数组）
const data = [
  { value: 40, name: "智慧文旅平台", percentage: "40%" },
  { value: 10, name: "携程", percentage: "10%" },
  { value: 20, name: "飞猪", percentage: "20%" },
  { value: 30, name: "其他渠道", percentage: "30%" }
];

// 2. ECharts核心配置项（移除ECOption类型，简化函数参数）
const option = {
  grid: {
    top: "0%",
    left: "2%",
    right: "2%",
    bottom: "0%"
  },
  tooltip: {
    trigger: "item",
    formatter: "{b} :  {c}人"
  },
  legend: {
    show: true,
    top: "middle",
    left: "20px",
    icon: "circle",
    orient: "vertical",
    align: "auto",
    itemWidth: 10,
    textStyle: { color: "#fff" },
    itemGap: 20,
    // 简化formatter函数，移除参数类型注解
    formatter: function (name) {
      let text = "";
      // 简化循环，移除val的类型约束
      data.forEach((val) => {
        if (val.name === name) {
          text = name + " --- " + val.percentage;
        }
      });
      return text;
    },
    // 简化数据映射，移除类型约束
    data: data.map((val) => val.name)
  },
  series: [
    // 核心环形图（平台来源占比）
    {
      type: "pie",
      radius: ["60%", "85%"],
      center: ["68%", "45%"],
      color: ["#0E7CE2", "#FF8352", "#E271DE", "#F8456B", "#00FFFF", "#4AEAB0"],
      itemStyle: {
        borderColor: "#031845",
        borderWidth: 10
      },
      data: data, // 直接引用平台数据
      labelLine: { show: false },
      label: { show: false }
    },
    // 内层辅助环形1（透明占位）
    {
      type: "pie",
      radius: ["20%", "28%"],
      center: ["68%", "45%"],
      color: ["#ffffff", "red"],
      startAngle: 105,
      data: [
        {
          value: 30,
          name: "",
          itemStyle: { color: "transparent" }
        },
        {
          value: 5,
          name: "",
          itemStyle: { color: "transparent" }
        },
        {
          value: 65,
          name: "ddd",
          itemStyle: { color: "#ffffff" }
        }
      ],
      silent: true,
      labelLine: { show: false },
      label: { show: false }
    },
    // 内层辅助环形2（白色边框）
    {
      type: "pie",
      radius: [0, "30%"],
      center: ["68%", "45%"],
      startAngle: 90,
      data: [
        {
          value: 25,
          name: "1",
          itemStyle: {
            color: "transparent",
            borderWidth: 4,
            borderColor: "#ffffff"
          }
        },
        {
          value: 75,
          name: "2",
          itemStyle: { color: "transparent" }
        }
      ],
      selectedOffset: 10,
      silent: true,
      labelLine: { show: false },
      label: { show: false }
    },
    // 外层辅助环形（虚线效果）
    {
      type: "pie",
      radius: ["96%", "97%"],
      center: ["68%", "45%"],
      color: ["#007afe", "transparent", "#007afe", "transparent", "#007afe", "transparent"],
      data: [
        { value: 17, name: "11" },
        { value: 17, name: "22" },
        { value: 17, name: "33" },
        { value: 17, name: "44" },
        { value: 17, name: "55" },
        { value: 17, name: "66" }
      ],
      silent: true,
      labelLine: { show: false },
      label: { show: false }
    },
    // 中层辅助环形（点状装饰）
    {
      type: "pie",
      zlevel: 0,
      silent: true,
      radius: ["45%", "46%"],
      center: ["68%", "45%"],
      z: 10,
      label: { show: false },
      labelLine: { show: false },
      // 简化数组映射，移除_val和index的类型注解
      data: new Array(150).fill("").map((_val, index) => {
        if (index % 3 === 0) {
          return {
            name: (index + 1).toString(),
            value: 10,
            itemStyle: {
              color: "#fff",
              borderWidth: 0,
              borderColor: "rgba(0,0,0,0)"
            }
          };
        } else {
          return {
            name: (index + 1).toString(),
            value: 25,
            itemStyle: {
              color: "rgba(0,0,0,0)",
              borderWidth: 0,
              borderColor: "rgba(0,0,0,0)"
            }
          };
        }
      })
    },
    // 中层渐变环形（装饰效果）
    {
      type: "pie",
      zlevel: 0,
      silent: true,
      radius: ["58%", "60%"],
      center: ["68%", "45%"],
      z: 10,
      startAngle: 90,
      label: { show: false },
      color: ["red", "blue", "red", "blue"],
      labelLine: { show: false },
      data: [
        {
          name: "r1",
          value: 25,
          itemStyle: {
            color: {
              type: "linear",
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: "rgba(51,149,191,0.5)" },
                { offset: 1, color: "rgba(51,149,191,0)" }
              ],
              global: false
            }
          }
        },
        {
          name: "r2",
          value: 25,
          itemStyle: {
            color: {
              type: "linear",
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: "rgba(0,0,0,0)" },
                { offset: 1, color: "rgba(51,149,191,0.5)" }
              ],
              global: false
            }
          }
        },
        {
          name: "r3",
          value: 25,
          itemStyle: {
            color: {
              type: "linear",
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: "rgba(0,0,0,0)" },
                { offset: 1, color: "rgba(51,149,191,0.5)" }
              ],
              global: false
            }
          }
        },
        {
          name: "r4",
          value: 25,
          itemStyle: {
            color: {
              type: "linear",
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: "rgba(51,149,191,0.5)" },
                { offset: 1, color: "rgba(0,0,0,0)" }
              ],
              global: false
            }
          }
        }
      ]
    }
  ]
};
</script>

<style lang="scss" scoped>
.echarts {
  width: 100%;
  height: 100%;
}
</style>
<template>
  <!-- 中国地图 -->
  <div class="map-ball"></div>
  <div id="mapChart" class="echarts">
    <ECharts :option="option" :resize="false" />
  </div>
</template>

<script setup>
import mapJson from "../assets/china.json";
import echarts from "../echarts/config/index.js";
import ECharts from "../echarts/index.vue";

echarts.registerMap("china", mapJson);

const option = {
  tooltip: {
    trigger: "item"
  },
  grid: {
    left: "0px",
    right: "80px",
    top: "10px",
    bottom: "10px"
  },
  geo: {
    map: "china",
    zoom: 1.6,
    center: [102.848234, 35.82333],
    scaleLimit: {
      min: 0.8
    },
    label: {
      color: "#fff",
      show: true
    },
    emphasis: {
      label: {
        color: "#fff",
        show: true
      },
      itemStyle: {
        areaColor: {
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            { offset: 0, color: "#073684" },
            { offset: 1, color: "#2B91B7" }
          ]
        }
      }
    },
    roam: false,
    itemStyle: {
      areaColor: {
        x: 0,
        y: 0,
        x2: 0,
        y2: 1,
        colorStops: [
          { offset: 0, color: "#073684" },
          { offset: 1, color: "#061E3D" }
        ]
      },
      // 简化线性渐变创建（移除TS类型约束，直接调用echarts.graphic.LinearGradient）
      borderColor: new echarts.graphic.LinearGradient(
        0,
        0,
        0,
        1,
        [
          { offset: 0, color: "#00F6FF" },
          { offset: 1, color: "#87ADCB" }
        ],
        false
      ),
      shadowColor: "rgba(10,76,139,1)",
      shadowOffsetY: 0,
      shadowBlur: 60,
      borderWidth: 1
    },
    tooltip: {
      show: true,
      formatter: (params) => "A"
    }
  },
  series: [
   
  ]
};
</script>

<style lang="scss" scoped>
.echarts {
  width: 100%;
  height: 100%;
}

.map-ball {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 900px;
  height: 900px;
  transform: translate(-50%, -50%);

  img {
    width: 500px;
    height: 500px;
  }
}
</style>
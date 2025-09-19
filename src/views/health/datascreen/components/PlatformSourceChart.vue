<template>
  <!-- 平台来源 -->
  <div class="echarts">
    <ECharts :option="option" :resize="false" />
  </div>
</template>

<script setup>
import ECharts from "../echarts/index.vue";
import i18n from "@/language";

const props = defineProps({
  data: {
    type: Object,
    default: () => {}
  }
});

const data = computed(() => {
 return getStatsWithCheckupAsTotal(props.data)
});

// 2. ECharts核心配置项（移除ECOption类型，简化函数参数）
const option = computed(() => ({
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
    top: "2px",
    left: "5px",
    icon: "circle",
    orient: "vertical",
    align: "auto",
    zlevel: -1, // 层级容器（默认 0）
    itemWidth: 8,
    textStyle: { color: "#fff" ,fontSize: 15},
    itemGap: 5,
    // 简化formatter函数，移除参数类型注解
    formatter: function (name) {
      let text = "";
      // 简化循环，移除val的类型约束
      data.value.forEach((val) => {
        if (val.name === name) {
          let str = name.length > 6 ? name.slice(0, 6) + "..." : name;
          text = `${str} (${val.percentage})`
          // text = str + " --- " + val.percentage;
        }
      });
      return text;
    },
    // 简化数据映射，移除类型约束
    data: data.value.map((val) => val.name)
  },
  series: [
    // 核心环形图（平台来源占比）
    {
      type: "pie",
      radius: ["60%", "85%"],
      center: ["68%", "45%"],
      color: ["#0E7CE2", "#FF8352", "#E271DE", "#F8456B", "#00FFFF", "#4AEAB0", "#FFC725", "#C0C0C0","#57C88C", "#F5A623", "#FFC0CB"],
      itemStyle: {
        borderColor: "#031845",
        borderWidth: 10
      },
      data: data.value, // 直接引用平台数据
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
}));

const itemCount = 10;
const getStatsWithCheckupAsTotal = (data) => {
  // 1. 提取体检总数（作为计算百分比的基准）
  const checkupCount = data.checkupCount || 0;
  
  // 2. 处理其他数据（排除体检总数）
  const statsArray = Object.entries(data)
    .filter(([key]) => key !== 'checkupCount') // 排除体检总数本身
    .map(([key, value]) => {
      const nameMap = {
        bfCount: i18n.global.t('route.bf'),
        boCount: i18n.global.t('route.spo'),
        bpCount: i18n.global.t('route.bp'),
        ahCount: i18n.global.t('route.temperature'),
        ueCount: i18n.global.t('route.urine'),
        visionCount: i18n.global.t('route.vision'),
        waistCount: i18n.global.t('route.whr'),
        rtcfCount: i18n.global.t('route.rtcf'),
        xhdbCount: i18n.global.t('route.hemoglobin'),
        bgCount: i18n.global.t('route.bs'),
        uaCount: i18n.global.t('route.ua'),
        choCount: i18n.global.t('route.cho'),
        ecgCount: i18n.global.t('route.ecg'),
        scl90Count: i18n.global.t('route.scl90'),
        zytzbsCount: i18n.global.t('route.zytzbs'),
        mediaDiagnosisCount: i18n.global.t('route.diagnosis')
      };
      return {
        name: nameMap[key] || key,
        value: value
      };
    });

  // 3. 过滤0值并排序
  const filteredAndSorted = statsArray
    .filter(item => item.value > 0)
    .sort((a, b) => b.value - a.value);

  // 4. 获取前5名
  const top5 = filteredAndSorted.slice(0, itemCount);
  
  // 5. 计算剩余项的总和（第6名及以后）
  const otherSum = filteredAndSorted.slice(itemCount).reduce((sum, item) => sum + item.value, 0);

  // 6. 计算各项百分比（以体检总数为基准）并构建结果
  const result = top5.map(item => ({
    ...item,
    // 体检总数为0时避免除法错误，直接显示0%
    percentage: checkupCount > 0 
      ? `${Math.round((item.value / checkupCount) * 100)}%` 
      : '0%'
  }));

  // 7. 添加other项（如果有剩余数据）
  if (otherSum > 0) {
    result.push({
      name: i18n.global.t('common.other'),
      value: otherSum,
      percentage: checkupCount > 0
        ? `${Math.round((otherSum / checkupCount) * 100)}%`
        : '0%'
    });
  }
  return result;
};
</script>

<style lang="scss" scoped>
.echarts {
  width: 100%;
  height: 100%;
}
</style>
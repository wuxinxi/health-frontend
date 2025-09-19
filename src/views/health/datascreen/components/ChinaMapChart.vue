<template>
  <!-- 中国地图 -->
  <div class="map-ball"></div>
  <div id="mapChart" class="echarts">
    <ECharts 
      v-if="option"
      ref="mapChartRef"
      :option="option" 
      :resize="false" 
      :onClick="handleMapClick" />
  </div>
  <!-- 加载状态 -->
  <div v-if="loading" class="loading-overlay">
    <div class="loading-spinner"></div>
    <div class="loading-text">加载中...</div>
  </div>
</template>

<script setup>
import { getDeviceDistribution, getProvinceDeviceDetail } from '@/api/health/device_distribution';
import { deviceDistributionMockData, provinceDetailMockData } from '@/mock/deviceDistribution';
import { computed, onMounted, ref } from 'vue';
import mapJson from "../assets/china.json";
import echarts from "../echarts/config/index.js";
import ECharts from "../echarts/index.vue";

// 地图配置（初始为 null，数据加载后赋值）
const option = ref(null);          
const mapChartRef = ref(null);      

echarts.registerMap("china", mapJson);

// 响应式数据
const deviceData = ref([]);
const loading = ref(false);
const selectedProvince = ref('');

// 获取设备分布数据
const fetchDeviceData = async () => {
  try {
    loading.value = true;
    // 生产环境使用真实API，开发环境使用Mock数据
    if (process.env.NODE_ENV === 'development') {
      // 模拟API调用延时
      await new Promise(resolve => setTimeout(resolve, 500));
      deviceData.value = deviceDistributionMockData.data.provinceData;
    } else {
      const response = await getDeviceDistribution();
      deviceData.value = response.data.provinceData;
    }

    // 数据加载完成后构建地图配置
    buildMapOption();
  } catch (error) {
    console.error('获取设备分布数据失败:', error);
    // 降级使用Mock数据
    deviceData.value = deviceDistributionMockData.data.provinceData;
    buildMapOption();
  } finally {
    loading.value = false;
  }
};

// 处理地图点击事件
const handleMapClick = async (params) => {
  if (params.componentType === 'geo') {
    selectedProvince.value = params.name;
    try {
      // 获取省份详细信息
      let detailData;
      if (process.env.NODE_ENV === 'development') {
        detailData = provinceDetailMockData[params.name];
      } else {
        const response = await getProvinceDeviceDetail(params.name);
        detailData = response.data;
      }
      
      if (detailData) {
        console.log(`${params.name}设备详情:`, detailData);
        // 这里可以触发事件或调用父组件方法显示详情面板
      }
    } catch (error) {
      console.error('获取省份详情失败:', error);
    }
  }
};

// 组件挂载时获取数据
onMounted(() => {
  fetchDeviceData();
});

const buildMapOption = () => {
  option.value = {
  // 1. 提示框配置（鼠标交互时显示的信息框）
  tooltip: {
    trigger: "item", // 触发方式：hover到"具体区域"（如单个省份）时显示提示框
  },

  // 2. 布局网格配置（控制图表整体边距，避免内容贴边或被截断）
  grid: {
    left: "0px", // 图表左边缘距离容器左侧的距离
    right: "80px", // 图表右边缘距离容器右侧的距离（预留空间，可后续加图例）
    top: "10px", // 图表上边缘距离容器顶部的距离
    bottom: "10px" // 图表下边缘距离容器底部的距离
  },

  // 3. 地理坐标系（核心：定义中国地图的样式、位置和交互）
  geo: {
    map: "china", // 地图类型：使用"中国地图"（需提前引入中国地图GeoJSON数据）
    zoom: 1.6, // 地图初始缩放比例（1.6倍放大，使地图细节更清晰）
    center: [102.848234, 36.82333], // 地图中心点坐标（经度, 纬度）→ 定位在甘肃省附近
    scaleLimit: {
      min: 0.8 // 地图最小缩放限制（防止过度缩小导致地图模糊或变形）
    },

    // 3.1 地图标签（省份名称，如"甘肃""陕西"）默认样式
    label: {
      color: "#fff", // 标签文字颜色：白色（适配深色地图背景，避免看不清）
      show: true, // 是否显示标签：是（默认显示所有省份名称）
      fontSize : 15,
      formatter: (params) => {
        const hasDevice = deviceData.value.some(item => item.name === params.name);
        console.log('hasDevice', hasDevice);
        
        const dot = hasDevice ? "{dot|●} " : "";
        if (params.name === '甘肃') {
          return `{gs|${params.name}}${dot}`;
        }
         if (params.name === '内蒙古') {
          return `{nmg|${params.name}}${dot}`;
        }
        return`${params.name}${dot}`
      },
      rich: {
         dot: {
          color: "#32CD32", // 绿色（设备标记色）
          fontSize: 18, // 绿点大小（比文字稍大，更醒目）
          marginRight: 4, // 绿点与文字的间距（避免贴太近）
        },
        gs: {
          fontSize: 15, 
            padding: [0, 0, 0, 50]
        },
        nmg: {
          fontSize: 15, 
          padding: [0, 0, 0, 100]
        }
      }
    },

    // 3.2 鼠标hover（悬浮）时的强调样式（突出当前选中的省份）
    emphasis: {
      // hover时标签样式（保持与默认一致，避免文字消失）
      label: {
        color: "#fff", // 标签文字仍为白色
        show: true, // hover时仍显示标签,
        fontSize : 18,
         formatter: (params) => {
        if (params.name === '甘肃') {
          return `{gs|${params.name}}`;
        }
         if (params.name === '内蒙古') {
          return `{nmg|${params.name}}`;
        }
        return params.name;
      },
      rich: {
        gs: {
          fontSize: 18, 
          padding: [0, 0, 0, 50]
        },
        nmg: {
          fontSize: 18, 
          padding: [0, 0, 0, 100]
        }
      },
      },
      // hover时省份填充色（比默认色更亮，增强视觉反馈）
      itemStyle: {
        areaColor: {
          x: 0, // 渐变起始x坐标（0表示左）
          y: 0, // 渐变起始y坐标（0表示上）
          x2: 0, // 渐变结束x坐标（0表示左，即垂直渐变）
          y2: 1, // 渐变结束y坐标（1表示下）
          colorStops: [ // 渐变颜色节点
            { offset: 0, color: "#073684" }, // 起始色：深蓝色
            { offset: 1, color: "#2B91B7" }  // 结束色：亮蓝色（hover时更醒目）
          ]
        }
      }
    },

    roam: false, // 是否允许鼠标操作地图：false（禁止缩放、平移，固定视角）
    // 3.3 地图默认样式（未hover时的基础样式）
    itemStyle: {
      // 省份填充色（垂直渐变，营造深色主题氛围）
      areaColor: {
        x: 0,
        y: 0,
        x2: 0,
        y2: 1,
        colorStops: [
          { offset: 0, color: "#073684" }, // 起始色：深蓝色
          { offset: 1, color: "#061E3D" }  // 结束色：深黑色（增强层次感）
        ]
      },
      // 省份边界线颜色（线性渐变，避免边界单调）
      borderColor: new echarts.graphic.LinearGradient(
        0, 0, // 渐变起始点（左上角）
        0, 1, // 渐变结束点（左下角，垂直渐变）
        [
          { offset: 0, color: "#00F6FF" }, // 起始色：亮青色
          { offset: 1, color: "#87ADCB" }  // 结束色：浅灰色
        ],
        false // 是否使用全局坐标：否（仅作用于边界线）
      ),
      shadowColor: "rgba(10,76,139,1)", // 地图整体阴影颜色：深蓝色（增强立体感）
      shadowOffsetY: 0, // 阴影垂直偏移量：0（无上下偏移）
      shadowBlur: 60, // 阴影模糊程度：60（强模糊，营造发光效果）
      borderWidth: 1 // 省份边界线宽度：1px（清晰但不突兀）
    },

    // 3.4 地图专属提示框（优先级高于外层tooltip，可单独配置）
    tooltip: {
      show: true, // 是否显示提示框：是
      formatter: (params) => {
        const data = deviceData.value.find(item => item.name === params.name);
        if (data) {
          return `${params.name}：${data.value}台设备`;
        }
        return `${params.name}：暂无设备`;
      }
    }
  },

  // 4. 数据系列（显示设备分布数据）
  series: [
  ]
}
}

// ECharts 中国地图配置项
// 核心功能：绘制深色主题的中国地图，显示设备分布情况，支持hover省份高亮效果
const option2 = computed(() => ({
  // 1. 提示框配置（鼠标交互时显示的信息框）
  tooltip: {
    trigger: "item", // 触发方式：hover到"具体区域"（如单个省份）时显示提示框
  },

  // 2. 布局网格配置（控制图表整体边距，避免内容贴边或被截断）
  grid: {
    left: "0px", // 图表左边缘距离容器左侧的距离
    right: "80px", // 图表右边缘距离容器右侧的距离（预留空间，可后续加图例）
    top: "10px", // 图表上边缘距离容器顶部的距离
    bottom: "10px" // 图表下边缘距离容器底部的距离
  },

  // 3. 地理坐标系（核心：定义中国地图的样式、位置和交互）
  geo: {
    map: "china", // 地图类型：使用"中国地图"（需提前引入中国地图GeoJSON数据）
    zoom: 1.6, // 地图初始缩放比例（1.6倍放大，使地图细节更清晰）
    center: [102.848234, 36.82333], // 地图中心点坐标（经度, 纬度）→ 定位在甘肃省附近
    scaleLimit: {
      min: 0.8 // 地图最小缩放限制（防止过度缩小导致地图模糊或变形）
    },

    // 3.1 地图标签（省份名称，如"甘肃""陕西"）默认样式
    label: {
      color: "#fff", // 标签文字颜色：白色（适配深色地图背景，避免看不清）
      show: true, // 是否显示标签：是（默认显示所有省份名称）
      fontSize : 15,
      formatter: (params) => {
        const hasDevice = true;
        const dot = hasDevice ? "{dot|●} " : "";
        if (params.name === '甘肃') {
          return `{gs|${params.name}}${dot}`;
        }
         if (params.name === '内蒙古') {
          return `{nmg|${params.name}}${dot}`;
        }
        return`${params.name}${dot}`
      },
      rich: {
         dot: {
          color: "#32CD32", // 绿色（设备标记色）
          fontSize: 18, // 绿点大小（比文字稍大，更醒目）
          marginRight: 4, // 绿点与文字的间距（避免贴太近）
        },
        gs: {
          fontSize: 15, 
            padding: [0, 0, 0, 50]
        },
        nmg: {
          fontSize: 15, 
          padding: [0, 0, 0, 100]
        }
      }
    },

    // 3.2 鼠标hover（悬浮）时的强调样式（突出当前选中的省份）
    emphasis: {
      // hover时标签样式（保持与默认一致，避免文字消失）
      label: {
        color: "#fff", // 标签文字仍为白色
        show: true, // hover时仍显示标签,
        fontSize : 18,
         formatter: (params) => {
        if (params.name === '甘肃') {
          return `{gs|${params.name}}`;
        }
         if (params.name === '内蒙古') {
          return `{nmg|${params.name}}`;
        }
        return params.name;
      },
      rich: {
        gs: {
          fontSize: 18, 
          padding: [0, 0, 0, 50]
        },
        nmg: {
          fontSize: 18, 
          padding: [0, 0, 0, 100]
        }
      },
      },
      // hover时省份填充色（比默认色更亮，增强视觉反馈）
      itemStyle: {
        areaColor: {
          x: 0, // 渐变起始x坐标（0表示左）
          y: 0, // 渐变起始y坐标（0表示上）
          x2: 0, // 渐变结束x坐标（0表示左，即垂直渐变）
          y2: 1, // 渐变结束y坐标（1表示下）
          colorStops: [ // 渐变颜色节点
            { offset: 0, color: "#073684" }, // 起始色：深蓝色
            { offset: 1, color: "#2B91B7" }  // 结束色：亮蓝色（hover时更醒目）
          ]
        }
      }
    },

    roam: false, // 是否允许鼠标操作地图：false（禁止缩放、平移，固定视角）
    // 3.3 地图默认样式（未hover时的基础样式）
    itemStyle: {
      // 省份填充色（垂直渐变，营造深色主题氛围）
      areaColor: {
        x: 0,
        y: 0,
        x2: 0,
        y2: 1,
        colorStops: [
          { offset: 0, color: "#073684" }, // 起始色：深蓝色
          { offset: 1, color: "#061E3D" }  // 结束色：深黑色（增强层次感）
        ]
      },
      // 省份边界线颜色（线性渐变，避免边界单调）
      borderColor: new echarts.graphic.LinearGradient(
        0, 0, // 渐变起始点（左上角）
        0, 1, // 渐变结束点（左下角，垂直渐变）
        [
          { offset: 0, color: "#00F6FF" }, // 起始色：亮青色
          { offset: 1, color: "#87ADCB" }  // 结束色：浅灰色
        ],
        false // 是否使用全局坐标：否（仅作用于边界线）
      ),
      shadowColor: "rgba(10,76,139,1)", // 地图整体阴影颜色：深蓝色（增强立体感）
      shadowOffsetY: 0, // 阴影垂直偏移量：0（无上下偏移）
      shadowBlur: 60, // 阴影模糊程度：60（强模糊，营造发光效果）
      borderWidth: 1 // 省份边界线宽度：1px（清晰但不突兀）
    },

    // 3.4 地图专属提示框（优先级高于外层tooltip，可单独配置）
    tooltip: {
      show: true, // 是否显示提示框：是
      formatter: (params) => {
        const data = deviceData.value.find(item => item.name === params.name);
        if (data) {
          return `${params.name}：${data.value}台设备`;
        }
        return `${params.name}：暂无设备`;
      }
    }
  },

  // 4. 数据系列（显示设备分布数据）
  series: [
  ]
}));
</script>

<style lang="scss" scoped>
.echarts {
  width: 100%;
  height: 100%;
  position: relative;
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

// 加载状态样式
.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #4ECDC4;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.loading-text {
  color: #fff;
  margin-top: 10px;
  font-size: 14px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
</style>
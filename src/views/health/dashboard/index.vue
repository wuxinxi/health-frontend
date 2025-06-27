<template>
  <div class="dashboard-container">
    <!-- Top Header -->
    <div class="main-header">
      <img src="@/assets/dashboard/pic-top-bg.png" alt="Header Background" class="header-bg-img">
      <div class="fullscreen-icon" @click="toggleFullScreen">
        <svg-icon :icon-class="isFullscreen ? 'exit-fullscreen' : 'fullscreen'" />
      </div>
      <div class="main-title-container">
        <h1 class="main-title">互联网+医疗大健康管理系统</h1>
      </div>
      <div class="header-stats-top">
        <div class="stats-left">
          <div class="stat-item">
            <div class="stat-label">总检测数</div>
            <div class="stat-value">{{ checkupStatistics.medicalCount }}</div>
          </div>
          <div class="stat-item">
            <div class="stat-label">今日检测数</div>
            <div class="stat-value">{{ checkupStatistics.todayNewMedicalCount }}</div>
          </div>
        </div>
        <div class="stats-right">
          <div class="stat-item datetime">
            <div class="stat-value">{{ currentDateTime }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Content Sections -->
    <div class="content-grid">
     
      <!-- top -->
      <div class="top-content-section">
        <div class="data-module data-display-module">
          <div class="module-title-bar">
            <img src="@/assets/dashboard/horn-L-t.png" class="horn horn-lt" alt="horn">
            <img src="@/assets/dashboard/horn-R-t.png" class="horn horn-rt" alt="horn">
            <img src="@/assets/dashboard/horn-L-b.png" class="horn horn-lb" alt="horn">
            <img src="@/assets/dashboard/horn-R-b.png" class="horn horn-rb" alt="horn">
            <span class="module-title-text">指标数据展示</span>
          </div>
          <div class="module-content">
            <div class="table-container">
              <table>
                <thead>
                  <tr>
                    <th>时间</th>
                    <th>姓名</th>
                    <th>性别</th>
                    <th>指标</th>
                    <th>数据来源</th>
                    <th>医院</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(item, index) in tableData" :key="index">
                    <td>{{ item.time }}</td>
                    <td>{{ item.name }}</td>
                    <td>{{ item.gender }}</td>
                    <td>{{ item.metrics }}</td>
                    <td>{{ item.source }}</td>
                    <td>{{ item.hospital }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <!-- Stats moved to top -->
          </div>
        </div>
      </div>

      <!-- Bottom Column -->
      <div class="bottom-content-section">
        <div class="data-module module-3">
          <div class="module-title-bar">
            <img src="@/assets/dashboard/horn-L-t.png" class="horn horn-lt" alt="horn">
            <img src="@/assets/dashboard/horn-R-t.png" class="horn horn-rt" alt="horn">
            <img src="@/assets/dashboard/horn-L-b.png" class="horn horn-lb" alt="horn">
            <img src="@/assets/dashboard/horn-R-b.png" class="horn horn-rb" alt="horn">
            <span class="module-title-text">监测数据年度分布</span>
          </div>
          <div class="module-content chart-placeholder">
            <div ref="chartRef" style="width:100%;height:100%;"></div>
          </div>
        </div>
        <div class="data-module module-4">
          <div class="module-title-bar">
            <img src="@/assets/dashboard/horn-L-t.png" class="horn horn-lt" alt="horn">
            <img src="@/assets/dashboard/horn-R-t.png" class="horn horn-rt" alt="horn">
            <img src="@/assets/dashboard/horn-L-b.png" class="horn horn-lb" alt="horn">
            <img src="@/assets/dashboard/horn-R-b.png" class="horn horn-rb" alt="horn">
            <span class="module-title-text">医院年度监测数排名</span>
          </div>
          <div class="module-content ranking-placeholder">
            <div class="ranking-list">
              <div v-for="(item, index) in deptRankingData" :key="index" class="ranking-item">
                <span class="dept-name">{{ item.deptName }}</span>
                <div class="progress-bar-container">
                  <div class="progress-bar" :style="{ width: (item.count / maxCount * 100) + '%' }"></div>
                </div>
                <span class="dept-count">{{ item.count }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import SvgIcon from '@/components/SvgIcon/index.vue';
import * as echarts from 'echarts';
import { computed, onMounted, onUnmounted, ref } from 'vue';

import { getUserAnnualStatistics, getUserAnnualStatisticsByDeptId, getUserCheckupCountStatistics } from '@/api/health/dashboard';

const tableData = ref([
  {
    time: '2024-11-18',
    name: '张**',
    gender: '女',
    metrics: '血压:120/80;正常范围',
    source: '智能手环',
    hospital: '上海市第一人民医院'
  },
  {
    time: '2024-11-19',
    name: '李**',
    gender: '男',
    metrics: '血糖:5.5mmol/L;正常',
    source: '健康一体机',
    hospital: '北京市协和医院'
  },
  {
    time: '2024-11-20',
    name: '王**',
    gender: '女',
    metrics: '血氧:98%;良好',
    source: '健康驿站',
    hospital: '广州市中山大学附属第一医院'
  },
  {
    time: '2024-11-21',
    name: '王**',
    gender: '女',
    metrics: '血氧:98%;良好',
    source: '健康驿站',
    hospital: '广州市中山大学附属第一医院'
  },
  {
    time: '2024-11-22',
    name: '王**',
    gender: '女',
    metrics: '血氧:98%;良好',
    source: '健康驿站',
    hospital: '广州市中山大学附属第一医院'
  },
  {
    time: '2024-11-23',
    name: '王**',
    gender: '女',
    metrics: '血氧:98%;良好',
    source: '健康驿站',
    hospital: '广州市中山大学附属第一医院'
  }, {
    time: '2024-11-24',
    name: '王**',
    gender: '女',
    metrics: '血氧:98%;良好',
    source: '健康驿站',
    hospital: '广州市中山大学附属第一医院'
  }, {
    time: '2024-11-25',
    name: '王**',
    gender: '女',
    metrics: '血氧:98%;良好',
    source: '健康驿站',
    hospital: '广州市中山大学附属第一医院'
  }, {
    time: '2024-11-26',
    name: '王**',
    gender: '女',
    metrics: '血氧:98%;良好',
    source: '健康驿站',
    hospital: '广州市中山大学附属第一医院'
  }, {
    time: '2024-11-27',
    name: '王**',
    gender: '女',
    metrics: '血氧:98%;良好',
    source: '健康驿站',
    hospital: '广州市中山大学附属第一医院'
  }, {
    time: '2024-11-28',
    name: '王**',
    gender: '女',
    metrics: '血氧:98%;良好',
    source: '健康驿站',
    hospital: '广州市中山大学附属第一医院'
  }, {
    time: '2024-11-29',
    name: '王**',
    gender: '女',
    metrics: '血氧:98%;良好',
    source: '健康驿站',
    hospital: '广州市中山大学附属第一医院'
  },{
    time: '2024-11-30',
    name: '王**',
    gender: '女',
    metrics: '血氧:98%;良好',
    source: '健康驿站',
    hospital: '广州市中山大学附属第一医院'
  },{
    time: '2024-11-31',
    name: '王**',
    gender: '女',
    metrics: '血氧:98%;良好',
    source: '健康驿站',
    hospital: '广州市中山大学附属第一医院'
  },
  {
    time: '2024-11-32',
    name: '王**',
    gender: '女',
    metrics: '血氧:98%;良好',
    source: '健康驿站',
    hospital: '广州市中山大学附属第一医院'
  },
  
]);

const checkupStatistics = ref({
  medicalCount: 0,
  todayNewMedicalCount: 0
})

const currentDateTime = ref('');
let timer = null;

const updateDateTime = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  const day = now.getDate().toString().padStart(2, '0');
  const hours = now.getHours().toString().padStart(2, '0');
  const minutes = now.getMinutes().toString().padStart(2, '0');
  const seconds = now.getSeconds().toString().padStart(2, '0');
  currentDateTime.value = `${year}年${month}月${day}日 ${hours}:${minutes}:${seconds}`;
};

const scrollInterval = ref(null);
const scrollSpeed = 50; // 滚动速度，值越小越快
const scrollStep = 1; // 每次滚动的像素

const startScroll = () => {
  const tableContainer = document.querySelector('.table-container');
  if (!tableContainer) return;

  scrollInterval.value = setInterval(() => {
    if (tableContainer.scrollTop + tableContainer.clientHeight >= tableContainer.scrollHeight) {
      // 滚动到底部，重置到顶部
      tableContainer.scrollTop = 0;
    } else {
      tableContainer.scrollTop += scrollStep;
    }
  }, scrollSpeed);
};

const stopScroll = () => {
  if (scrollInterval.value) {
    clearInterval(scrollInterval.value);
    scrollInterval.value = null;
  }
};

const chartRef = ref(null)
let chartInstance = null


function getAnnualStatistics() {
  getUserAnnualStatistics().then(res => {
    annualData.value = res.rows

    initChart()
  })
}
function getCheckupCountStatistics() {
  getUserCheckupCountStatistics().then(res => {
    const statistics = res.data
    checkupStatistics.value = statistics
  })
}

function getAnnualStatisticsByDeptId() {
  getUserAnnualStatisticsByDeptId().then(res => {
    deptRankingData.value = res.rows;
  })
}

getAnnualStatistics()
getCheckupCountStatistics()
getAnnualStatisticsByDeptId()

const deptRankingData = ref([]);

const maxCount = computed(() => {
  if (deptRankingData.value.length === 0) return 0;
  return Math.max(...deptRankingData.value.map(item => parseInt(item.count)));
});

const annualData = ref([]);

const initChart = () => { 
    const option = {
      tooltip: {
        trigger: 'axis',
        formatter: function(params) {
          const d = params[0];
          return `${d.axisValue}<br/>检测数: ${d.data}`;
        }
      },
      xAxis: {
        type: 'category',
        data: annualData.value.map(item => item.date),
        axisLabel: { color: '#7ec6ff' },
        axisLine: { lineStyle: { color: '#0f3460' } }
      },
      yAxis: {
        type: 'value',
        axisLabel: { color: '#7ec6ff' },
        splitLine: { lineStyle: { color: '#0f3460' } }
      },
      grid: { 
        left: 0, 
        right: 0, 
        top: 10, 
        bottom: 60,
        containLabel: true
      },
      series: [
        {
          data: annualData.value.map(item => item.count),
          type: 'line',
          smooth: true,
          symbol: 'circle',
          symbolSize: 8,
          lineStyle: { color: '#7ec6ff', width: 3 },
          itemStyle: { color: '#ffc107' },
          areaStyle: { color: 'rgba(126,198,255,0.15)' }
        }
      ]
    };
    
  if (chartInstance) {
    chartInstance.dispose()
  }
  
  chartInstance = echarts.init(chartRef.value)
  chartInstance.setOption(option)
  };

const isFullscreen = ref(false);

const toggleFullScreen = async () => {
  if (!document.fullscreenElement) {
    try {
      await document.documentElement.requestFullscreen();
      isFullscreen.value = true;
    } catch (err) {
      console.error('Error attempting to enable fullscreen:', err);
    }
  } else {
    if (document.exitFullscreen) {
      await document.exitFullscreen();
      isFullscreen.value = false;
    }
  }
};

// 监听全屏变化
const handleFullscreenChange = () => {
  isFullscreen.value = !!document.fullscreenElement;
};

onMounted(() => {
  updateDateTime();
  timer = setInterval(updateDateTime, 1000);
  startScroll();
  document.addEventListener('fullscreenchange', handleFullscreenChange);

  const tableContainer = document.querySelector('.table-container');
  if (tableContainer) {
    tableContainer.addEventListener('mouseenter', stopScroll);
    tableContainer.addEventListener('mouseleave', startScroll);
  }

  // initChart()
  window.addEventListener('resize', handleResize)
});

onUnmounted(() => {
  if (timer) {
    clearInterval(timer);
  }
  stopScroll();
  const tableContainer = document.querySelector('.table-container');
  if (tableContainer) {
    tableContainer.removeEventListener('mouseenter', stopScroll);
    tableContainer.removeEventListener('mouseleave', startScroll);
  }
  if (chartInstance) {
    chartInstance.dispose()
  }
  window.removeEventListener('resize', handleResize)
  document.removeEventListener('fullscreenchange', handleFullscreenChange);
});

const handleResize = () => {
  chartInstance && chartInstance.resize()
}

</script>

<style scoped>
.dashboard-container {
  width: 100%;
  height: 100vh; /* Full viewport height */
  background-color: #040c24; /* Dark blue background */
  color: #ffffff;
  font-family: 'Microsoft YaHei', 'Arial', sans-serif;
  overflow: hidden; /* Prevent scrollbars from the container itself */
  display: flex;
  flex-direction: column;
}

.main-header {
  width: 100%;
  height: 130px; /* Adjust as needed */
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
}

.content-grid {
  flex: 1 1 0%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: 0px 15px;
  gap: 15px;
}

.bottom-content-section {
  display: flex;
  flex-direction: row;
  height: 25vh; /* Fixed height for the bottom column */
}

.module-3 {
  flex: 3; 
  margin-right: 5px;
  border: 0.1rem solid rgba(32, 188, 252, .7);
}
.module-4 {
  flex: 2; 
  margin-left: 5px;
  border: 0.1rem solid rgba(32, 188, 252, .7);
}

.header-bg-img {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover; /* Cover the area, might crop */
  z-index: 1;
}

.main-title-container {
  position: relative;
  z-index: 2;
  text-align: center;
}

.top-content-section {
  flex: 1 1 0%;
  min-height: 0;
  display: flex;
  flex-direction: column;
   border: 0.1rem solid rgba(32, 188, 252, .7);
}

.main-title {
  font-size: 1.8em; /* Adjusted for better presence */
  color: #ffffff;
  margin-top: -30px;
  font-weight: bold;
  text-shadow: 0 0 10px rgba(0, 123, 255, 0.7);
  /* The title text is centered by text-align: center on .main-title-container */
}

.header-stats-top {
  position: absolute;
  bottom: 10px;
  left: 15px;
  right: 15px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.9em;
  color: #7ec6ff;
  z-index: 2;
  padding: 10px 20px;
  background: linear-gradient(90deg, rgba(0, 147, 233, 0.2) 0%, rgba(0, 108, 172, 0.2) 100%);
  /* border: 1px solid rgba(32, 188, 252, 0.3); */
  border-radius: 4px;
  box-shadow: 0 0 20px rgba(32, 188, 252, 0.1);
}

.stats-left {
  display: flex;
  gap: 40px;
}

.stats-right {
  margin-left: auto;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0 25px;
  position: relative;
}

.stats-left .stat-item:first-child::after {
  content: '';
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 1px;
  height: 70%;
  background: linear-gradient(180deg, transparent, rgba(32, 188, 252, 0.5), transparent);
}

.stat-label {
  font-size: 1.1em;
  color: rgba(126, 198, 255, 0.8);
  margin-bottom: 8px;
  text-transform: uppercase;
  letter-spacing: 1px;
  font-weight: 500;
}

.stat-value {
  font-size: 1.8em;
  font-weight: bold;
  color: #ffffff;
  text-shadow: 0 0 15px rgba(32, 188, 252, 0.8),
               0 0 30px rgba(32, 188, 252, 0.4);
  letter-spacing: 2px;
}

.header-stats-top .datetime {
  min-width: 350px;
}

.header-stats-top .datetime .stat-value {
  font-size: 1.5em;
  color: #00ff9d;
  text-shadow: 0 0 15px rgba(0, 255, 157, 0.8),
               0 0 30px rgba(0, 255, 157, 0.4);
}

.data-display-module {
  display: flex;
  flex-direction: column;
  flex: 1 1 0%;
  min-height: 0;
}

.module-title-bar {
  height: 40px;
  background-image: url('@/assets/dashboard/mod-title-bg.png');
  background-repeat: no-repeat;
  background-size: 100% 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  margin-bottom: 10px;
}

.module-title-text {
  color: #ffffff;
  font-size: 1.1em;
  font-weight: bold;
}

.horn {
  position: absolute;
  width: 15px;
  height: 15px;
  z-index: 2;
}
.horn-lt { 
  top: -1px; 
  left: -1px; 
}
.horn-rt { 
  top: -1px; 
  right: -1px; 
}
.horn-lb { 
  bottom: -1px; 
  left: -1px; 
}
.horn-rb { 
  bottom: -1px; 
  right: -1px; 
}

.module-content {
  flex: 1 1 0%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  padding: 0px 10px;
  color: #c0c0c0;
  overflow: hidden;
}

.module-content p {
  text-align: center;
  margin-top: 20px;
}

.table-container {
  flex: 1 1 0%;
  min-height: 0;
  width: 100%;
  height: 100%;
  overflow-y: auto;
  position: relative;
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 1.1em;
}

th,
td {
  padding: 12px 15px;
  text-align: left;
  border: 1px solid rgba(32, 188, 252, 0.2);
}

th {
  background: linear-gradient(180deg, rgba(0, 147, 233, 0.9) 0%, rgba(0, 108, 172, 0.9) 100%);
  color: #ffffff;
  font-weight: bold;
  position: sticky;
  top: -1px;
  z-index: 2;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}

tbody tr {
  transition: all 0.3s;
  background-color: rgba(16, 42, 90, 0.6);
}

tbody tr:nth-child(even) {
  background-color: rgba(22, 57, 120, 0.6);
}

tbody tr:hover {
  background-color: rgba(32, 188, 252, 0.2);
  transform: scale(1.01);
}

td {
  color: #7ec6ff;
  font-size: 1em;
}

/* 为不同类型的数据添加不同的颜色 */
td:nth-child(4) {  /* 指标列 */
  color: #00ff9d;  /* 医疗相关的绿色 */
}

td:nth-child(5) {  /* 数据来源列 */
  color: #ffc107;  /* 醒目的黄色 */
}

td:nth-child(6) {  /* 医院列 */
  color: #00d4ff;  /* 浅蓝色 */
}

/* 添加表格内容的滚动动画效果 */
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

tbody tr {
  animation: fadeIn 0.5s ease-out forwards;
  animation-delay: calc(var(--row-index, 0) * 0.1s);
}

/* 自定义滚动条样式 */
.table-container::-webkit-scrollbar {
  width: 6px;
  background-color: rgba(16, 42, 90, 0.1);
}

.table-container::-webkit-scrollbar-thumb {
  background: linear-gradient(180deg, #0093e9 0%, #006cac 100%);
  border-radius: 3px;
}

.table-container::-webkit-scrollbar-track {
  background-color: rgba(16, 42, 90, 0.1);
}

.header-stats {
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding: 10px 0;
  font-size: 0.9em;
  border-top: 1px solid #0f3460;
  margin-top: auto; /* Pushes to the bottom of the flex container */
  background-color: rgba(10, 36, 80, 0.7);
  /* This class is no longer used for the top stats, but kept for potential other uses or if the old one is restored */
}

.header-stats span {
  margin: 0 10px;
}

.datetime {
  color: #7ec6ff; /* Light blue for datetime */
}

.chart-placeholder,
.ranking-placeholder {
  width: 100%;
  height: 100%;
  background-color: rgba(15, 52, 96, 0.3);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  font-size: 1.2em;
  color: #5a7a9c;
  border-radius: 4px;
  padding: 10px;
}

.ranking-list {
  width: 100%;
  height: 100%;
  overflow-y: auto;
}

.ranking-item {
  display: flex;
  align-items: center;
  margin-bottom: 5px;
  background-color: rgba(16, 42, 90, 0.6);
  padding: 5px 12px;
  border-radius: 4px;
  transition: all 0.3s;
}

.ranking-item:hover {
  background-color: rgba(32, 188, 252, 0.2);
}

.dept-name {
  flex-basis: 120px;
  color: #7ec6ff;
  font-size: 0.75em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.progress-bar-container {
  flex-grow: 1;
  height: 10px;
  background-color: rgba(0, 147, 233, 0.2);
  border-radius: 5px;
  margin: 0 10px;
  overflow: hidden;
}

.progress-bar {
  height: 100%;
  background: linear-gradient(90deg, #00ff9d, #00d4ff);
  border-radius: 5px;
  transition: width 0.5s ease-in-out;
}

.dept-count {
  color: #00ff9d;
  font-weight: bold;
  font-size: 1em;
  min-width: 30px;
  text-align: right;
}

/* Hide scrollbar for WebKit browsers */
.module-content::-webkit-scrollbar,
.table-container::-webkit-scrollbar {
  width: 0px; /* For Chrome, Safari, and Opera */
}

/* Hide scrollbar for Firefox */
.module-content,
.table-container {
  scrollbar-width: none; /* For Firefox */
}

/* Hide scrollbar for IE and Edge */
.module-content,
.table-container {
  -ms-overflow-style: none; /* For Internet Explorer and Edge */
}

.fullscreen-icon {
  position: absolute;
  top: 20px;
  right: 20px;
  z-index: 10;
  cursor: pointer;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #7ec6ff;
  transition: all 0.3s;
}

.fullscreen-icon:hover {
  color: #ffffff;
  transform: scale(1.1);
}

/* 只影响右侧医院年度监测数排名区域的高度和滚动，不影响其他UI */
.bottom-content-section,
.module-4,
.ranking-placeholder,
.ranking-list {
  min-height: 0 !important;
}

.module-4 {
  display: flex;
  flex-direction: column;
}

.ranking-placeholder {
  flex: 1 1 0%;
  display: flex;
  flex-direction: column;
}

.ranking-list {
  flex: 1 1 0%;
  overflow-y: auto;
  scrollbar-color: #00d4ff #102a5a;
}

</style>
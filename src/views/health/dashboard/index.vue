<template>
  <div class="dashboard-container">
    <!-- Top Header -->
    <div class="main-header">
      <img src="@/assets/dashboard/pic-top-bg.png" alt="Header Background" class="header-bg-img">
      <div class="fullscreen-icon" @click="toggleFullScreen">
        <svg-icon :icon-class="isFullscreen ? 'exit-fullscreen' : 'fullscreen'" />
      </div>
      <div class="main-title-container">
        <h1 class="main-title">{{ $t('common.systemTitle') }}</h1>
      </div>
      <div class="header-stats-top">
        <div class="stats-left">
          <div class="stat-item">
            <div class="stat-label">{{ $t('dashboard.totalCheckups') }}</div>
            <div class="stat-value">
              <count-up :end-val="checkupStatistics.medicalCount" :duration="2.5" :decimals="0" />
            </div>
          </div>
          <div class="stat-item">
            <div class="stat-label">{{ $t('dashboard.todayCheckups') }}</div>
            <div class="stat-value">
              <count-up :end-val="checkupStatistics.todayNewMedicalCount" :duration="2.5" :decimals="0" />
            </div>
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
            <span class="module-title-text">{{ $t('dashboard.indicatorDataDisplay') }}</span>
          </div>
          <div class="module-content">
            <div class="table-container">
              <table>
                <thead>
                  <tr>
                    <th>{{ $t('dashboard.time') }}</th>
                    <th>{{ $t('user.name') }}</th>
                    <th>{{ $t('views.gender') }}</th>
                    <th>{{ $t('dashboard.indicator') }}</th>
                    <th>{{ $t('dashboard.type') }}</th>
                    <th>{{ $t('dashboard.dept') }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(item, index) in tableData" :key="index">
                    <td>{{ item.checkupDate }}</td>
                    <td>{{ item.archiveName }}</td>
                    <td>{{ getGenderLabel(item.gender) }}</td>
                    <td>
                      <div class="ellipsis-2" :class="getContentStatusClass(item)">
                        {{ getContentSummary(item.content) }}
                      </div>
                    </td>
                    <td>{{ checkTypeLabel(item.checkType) }}</td>
                    <td>{{ item.deptName }}</td>
                  </tr>
                </tbody>
              </table>
              <div class="no-data" v-if="tableData.length === 0">
                <span>{{ $t('index.noData') }}</span>
              </div>
            </div>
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
            <span class="module-title-text">{{ $t('dashboard.annMonDataDist') }}</span>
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
            <span class="module-title-text">{{ $t('dashboard.annMonVolRankByInst') }}</span>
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
import { checkTypeLabel } from '@/language';
import { getGenderLabel } from '@/utils';
import { getContentStatusClass, getContentSummary } from '@/utils/checkups';
import dayjs from 'dayjs';
import * as echarts from 'echarts';
import CountUp from '@/views/components/CountUp.vue'
import SmartInterval from '@/utils/smartInterval'

import { getUserAnnualStatistics, getUserAnnualStatisticsByDeptId, getUserCheckupCountStatistics, getUserMedicalCheckupsList } from '@/api/health/dashboard';


const tableData = ref([]);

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

const scrollAnimationFrame = ref(null); // 用于保存 requestAnimationFrame 的 id
const scrollSpeed = 0.3; // 每帧滚动的像素，值越小越慢更丝滑
let scrollRemainder = 0; // 用于累计小数进度

const startScroll = () => {
  const tableContainer = document.querySelector('.table-container');
  if (!tableContainer) return;

  const step = () => {
    // 使用更精确的条件判断，添加一个小的容差值
    const isAtBottom = tableContainer.scrollTop + tableContainer.clientHeight >= tableContainer.scrollHeight - 1;
    
    if (isAtBottom) {
      // 滚动到底部，重置到顶部
      tableContainer.scrollTop = 0;
      scrollRemainder = 0;
    } else {
      scrollRemainder += scrollSpeed;
      if (scrollRemainder >= 1) {
        const move = Math.floor(scrollRemainder);
        tableContainer.scrollTop += move;
        scrollRemainder -= move;
      }
    }
    scrollAnimationFrame.value = requestAnimationFrame(step);
  };
  scrollAnimationFrame.value = requestAnimationFrame(step);
};

const stopScroll = () => {
  if (scrollAnimationFrame.value) {
    cancelAnimationFrame(scrollAnimationFrame.value);
    scrollAnimationFrame.value = null;
  }
};

const chartRef = ref(null)
let chartInstance = null

function getListCheckups(isIncrement = false) {
  const now = dayjs().format('YYYY-MM-DD HH:mm:ss');
  const query = {
    pageNum: 1,
    pageSize: 30
  };
  if (isIncrement) {
    query.createTime = lastQueryTime;
  }
  getUserMedicalCheckupsList(query).then(res => {
    if (isIncrement) {
      // 增量拉取，追加新数据到表头
      if (Array.isArray(res.rows) && res.rows.length > 0) {
        tableData.value = res.rows.concat(tableData.value);
        // 限制最多保留100条数据，超过则删除旧数据
        if (tableData.value.length > 100) {
          tableData.value = tableData.value.slice(0, 100);
        }
      }
    } else {
      tableData.value = res.rows;
    }
    lastQueryTime = now;
  });
}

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

let lastQueryTime = dayjs().format('YYYY-MM-DD HH:mm:ss');
let smartInterval = null;

// 首次进入页面
getListCheckups();
getAnnualStatistics();
getCheckupCountStatistics();
getAnnualStatisticsByDeptId();

// 每分钟增量拉取
onMounted(() => {
  updateDateTime();
  timer = setInterval(updateDateTime, 1000);
  startScroll();
  document.addEventListener('fullscreenchange', handleFullscreenChange);

  // initChart()
  window.addEventListener('resize', handleResize)
  
  smartInterval = new SmartInterval({
    businessHours: ['08:00', '22:00'],
    peakHours: ['09:00-12:00', '14:00-16:00'],
    offHours: ['22:00', '08:00'],
    onTick: () => {
      getListCheckups(true);
      getCheckupCountStatistics();
    }
  });

});

onUnmounted(() => {
  if (timer) {
    clearInterval(timer);
  }
  stopScroll();

  if (chartInstance) {
    chartInstance.dispose()
  }
  window.removeEventListener('resize', handleResize)
  document.removeEventListener('fullscreenchange', handleFullscreenChange);
   
  if (smartInterval) {
    smartInterval.dispose();
    smartInterval = null;
  } 
});

const handleResize = () => {
  chartInstance && chartInstance.resize()
}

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

td:nth-child(1) {  /* 时间列 */
  width: 230px;
}

td:nth-child(2) {  /* 姓名列 */
  width: 150px;
}

td:nth-child(3) {  /* 性别列 */
  width: 100px;
}

td:nth-child(4) {  /* 指标列 */
  color: #00ff9d;  
}
.ellipsis-2 {
     display: -webkit-box;
     -webkit-line-clamp: 2;
     -webkit-box-orient: vertical;
     overflow: hidden;
     text-overflow: ellipsis;
     white-space: normal;
     word-break: break-all;
     /* 可选：限制最大高度，防止撑开行高 */
     max-height: 2.8em;
   }

td:nth-child(5) {  /* 类型列 */
  color: #ffc107;  
  width: 200px;
}

td:nth-child(6) {  /* 医院列 */
  color: #00d4ff;
  width: 300px;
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

.no-data {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 90%;
  font-size: 1.2em;
  color: #5a7a9c;
}
</style>
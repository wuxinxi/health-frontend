<template>
  <div class="dashboard-container">
    <!-- Top Header -->
    <div class="main-header">
      <img src="@/assets/dashboard/pic-top-bg.png" alt="Header Background" class="header-bg-img">
      <div class="main-title-container">
        <h1 class="main-title">互联网+医疗大健康管理系统</h1>
      </div>
      <div class="header-stats-top">
        <span>总检测数 617</span>
        <span>今日检测数 0</span>
        <span class="datetime">{{ currentDateTime }}</span>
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
            <!-- Placeholder for Chart -->
          </div>
        </div>
        <div class="data-module module-4">
          <div class="module-title-bar">
            <img src="@/assets/dashboard/horn-L-t.png" class="horn horn-lt" alt="horn">
            <img src="@/assets/dashboard/horn-R-t.png" class="horn horn-rt" alt="horn">
            <img src="@/assets/dashboard/horn-L-b.png" class="horn horn-lb" alt="horn">
            <img src="@/assets/dashboard/horn-R-b.png" class="horn horn-rb" alt="horn">
            <span class="module-title-text">医院监测数排名</span>
          </div>
          <div class="module-content ranking-placeholder">
            <!-- Placeholder for Ranking -->
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';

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
    time: '2024-11-20',
    name: '王**',
    gender: '女',
    metrics: '血氧:98%;良好',
    source: '健康驿站',
    hospital: '广州市中山大学附属第一医院'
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
    time: '2024-11-20',
    name: '王**',
    gender: '女',
    metrics: '血氧:98%;良好',
    source: '健康驿站',
    hospital: '广州市中山大学附属第一医院'
  }, {
    time: '2024-11-20',
    name: '王**',
    gender: '女',
    metrics: '血氧:98%;良好',
    source: '健康驿站',
    hospital: '广州市中山大学附属第一医院'
  }, {
    time: '2024-11-20',
    name: '王**',
    gender: '女',
    metrics: '血氧:98%;良好',
    source: '健康驿站',
    hospital: '广州市中山大学附属第一医院'
  }, {
    time: '2024-11-20',
    name: '王**',
    gender: '女',
    metrics: '血氧:98%;良好',
    source: '健康驿站',
    hospital: '广州市中山大学附属第一医院'
  }, {
    time: '2024-11-20',
    name: '王**',
    gender: '女',
    metrics: '血氧:98%;良好',
    source: '健康驿站',
    hospital: '广州市中山大学附属第一医院'
  }, {
    time: '2024-11-20',
    name: '王**',
    gender: '女',
    metrics: '血氧:98%;良好',
    source: '健康驿站',
    hospital: '广州市中山大学附属第一医院'
  }, {
    time: '2024-11-20',
    name: '王**',
    gender: '女',
    metrics: '血氧:98%;良好',
    source: '健康驿站',
    hospital: '广州市中山大学附属第一医院'
  }, {
    time: '2024-11-20',
    name: '王**',
    gender: '女',
    metrics: '血氧:98%;良好',
    source: '健康驿站',
    hospital: '广州市中山大学附属第一医院'
  }, {
    time: '2024-11-20',
    name: '王**',
    gender: '女',
    metrics: '血氧:98%;良好',
    source: '健康驿站',
    hospital: '广州市中山大学附属第一医院'
  }, {
    time: '2024-11-20',
    name: '王**',
    gender: '女',
    metrics: '血氧:98%;良好',
    source: '健康驿站',
    hospital: '广州市中山大学附属第一医院'
  }, {
    time: '2024-11-20',
    name: '王**',
    gender: '女',
    metrics: '血氧:98%;良好',
    source: '健康驿站',
    hospital: '广州市中山大学附属第一医院'
  }, {
    time: '2024-11-20',
    name: '王**',
    gender: '女',
    metrics: '血氧:98%;良好',
    source: '健康驿站',
    hospital: '广州市中山大学附属第一医院'
  }, {
    time: '2024-11-20',
    name: '王**',
    gender: '女',
    metrics: '血氧:98%;良好',
    source: '健康驿站',
    hospital: '广州市中山大学附属第一医院'
  }, {
    time: '2024-11-20',
    name: '王**',
    gender: '女',
    metrics: '血氧:98%;良好',
    source: '健康驿站',
    hospital: '广州市中山大学附属第一医院'
  },
  {
    time: '2024-11-21',
    name: '赵**',
    gender: '男',
    metrics: '体温:36.5℃;正常',
    source: '智能手表',
    hospital: '深圳市人民医院'
  },
  {
    time: '2024-11-22',
    name: '刘**',
    gender: '女',
    metrics: '心率:75bpm;安静心率',
    source: '健康一体机',
    hospital: '杭州市浙江大学医学院附属第一医院'
  }
]);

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

onMounted(() => {
  updateDateTime();
  timer = setInterval(updateDateTime, 1000);
});

onUnmounted(() => {
  if (timer) {
    clearInterval(timer);
  }
});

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
  flex: 1; /* Allow content-grid to take remaining space */
  display: flex;
  flex-direction: column;
  overflow-y: auto; /* Enable vertical scrolling for content */
}

.bottom-content-section {
  display: flex;
  flex-direction: row;
  height: 20vh; /* Fixed height for the bottom column */
}

.module-3,
.module-4 {
  flex: 1; /* Distribute space equally within the column */
  margin-bottom: 10px; /* Add some spacing between modules */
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
  flex: 1;
  overflow-y: auto;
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
  bottom: 10px; /* Adjust as needed */
  left: 15px; /* Corresponds to content-grid padding */
  right: 15px; /* Corresponds to content-grid padding */
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.9em;
  color: #7ec6ff; /* Theme color for text */
  z-index: 2;
}

.header-stats-top span {
  margin: 0 10px;
}

.header-stats-top .datetime {
  margin-left: auto; /* Pushes datetime to the right */
}

.content-grid {
  grid-template-columns: 1fr 2fr 1fr; /* Adjust ratios as needed */
  gap: 15px;
  padding: 15px;
  overflow: hidden; /* Prevent internal scrollbars if content overflows grid cells */
}

.column {
  display: flex;
  flex-direction: row;
  gap: 15px;
  overflow: hidden; /* Prevent scrollbars within columns */
}

.data-module {
  background-color: rgba(10, 36, 80, 0.5); /* Semi-transparent dark blue */
  border: 1px solid #0f3460;
  border-radius: 5px;
  position: relative;
  padding: 10px;
  display: flex;
  flex-direction: column;
  flex-grow: 1; /* Allow modules to grow and fill column space */
  min-height: 0; /* Important for flex children to shrink properly */
}

.data-display-module {
  flex-grow: 2; /* Make central table module larger */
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
  width: 15px; /* Adjust size as needed */
  height: 15px; /* Adjust size as needed */
}
.horn-lt { top: -1px; left: -1px; }
.horn-rt { top: -1px; right: -1px; }
.horn-lb { bottom: -1px; left: -1px; }
.horn-rb { bottom: -1px; right: -1px; }

.module-content {
  flex-grow: 1;
  overflow-y: auto; /* Allow content within modules to scroll if needed */
  padding: 10px;
  color: #c0c0c0; /* Lighter text for content */
}

.module-content p {
  text-align: center;
  margin-top: 20px;
}

.table-container {
  width: 100%;
  max-height: calc(100% - 40px); /* Adjust based on header-stats height */
  overflow-y: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th,
td {
  border: 1px solid #0f3460;
  padding: 8px 10px;
  text-align: left;
  font-size: 0.9em;
}

th {
  background-color: #0f3460;
  color: #ffffff;
  position: sticky;
  top: 0;
  z-index: 1;
}

tbody tr:nth-child(even) {
  background-color: rgba(28, 42, 74, 0.3);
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
  justify-content: center;
  align-items: center;
  font-size: 1.2em;
  color: #5a7a9c;
  border-radius: 4px;
}

/* Custom scrollbar for WebKit browsers */
.module-content::-webkit-scrollbar,
.table-container::-webkit-scrollbar {
  width: 6px;
}

.module-content::-webkit-scrollbar-track,
.table-container::-webkit-scrollbar-track {
  background: #0a1930;
}

.module-content::-webkit-scrollbar-thumb,
.table-container::-webkit-scrollbar-thumb {
  background: #0f3460;
  border-radius: 3px;
}

.module-content::-webkit-scrollbar-thumb:hover,
.table-container::-webkit-scrollbar-thumb:hover {
  background: #1c4a7e;
}
</style>
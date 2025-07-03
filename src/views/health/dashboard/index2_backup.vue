<template>
    <div class="dashboard2-container">
      <!-- 顶部栏 -->
      <div class="dashboard2-header">
        <div class="header-left">
          <h1 class="dashboard2-title">健康大数据平台</h1>
          <div class="dashboard2-datetime">{{ currentDateTime }}</div>
        </div>
        <div class="header-center">
          <div class="stat-card" v-for="item in statCards" :key="item.label">
            <div class="stat-label">{{ item.label }}</div>
            <div class="stat-value">{{ item.value }}</div>
          </div>
        </div>
        <div class="header-right">
          <div class="fullscreen-icon" @click="toggleFullScreen">
            <svg-icon :icon-class="isFullscreen ? 'exit-fullscreen' : 'fullscreen'" />
          </div>
        </div>
      </div>
  
      <!-- 主体内容 -->
      <div class="dashboard2-main">
        <!-- 左侧统计 -->
        <div class="main-left">
          <div class="module-card">
            <div class="module-title">慢性病统计</div>
            <ul class="disease-list">
              <li v-for="item in diseaseStats" :key="item.name">
                <span>{{ item.name }}</span>
                <span class="disease-value">{{ item.value }}</span>
              </li>
            </ul>
          </div>
          <div class="module-card">
            <div class="module-title">年龄分布</div>
            <div ref="agePieRef" class="pie-chart"></div>
          </div>
        </div>
        <!-- 中间地图 -->
        <div class="main-center">
          <div ref="mapRef" class="china-map"></div>
        </div>
        <!-- 右侧统计 -->
        <div class="main-right">
          <div class="module-card">
            <div class="module-title">检测率</div>
            <ul class="rate-list">
              <li v-for="item in checkRates" :key="item.name">
                <span>{{ item.name }}</span>
                <div class="rate-bar-bg">
                  <div class="rate-bar" :style="{ width: item.rate + '%' }"></div>
                </div>
                <span class="rate-value">{{ item.rate }}%</span>
              </li>
            </ul>
          </div>
          <div class="module-card">
            <div class="module-title">健康需求</div>
            <div ref="needBarRef" class="bar-chart"></div>
          </div>
        </div>
      </div>
      <!-- 底部统计 -->
      <div class="dashboard2-footer">
        <div class="footer-chart" ref="yearLineRef"></div>
        <div class="footer-chart" ref="deptBarRef"></div>
      </div>
    </div>
  </template>
  
  <script setup>
  import SvgIcon from '@/components/SvgIcon/index.vue'
import * as echarts from 'echarts'
import { onMounted, onUnmounted, ref } from 'vue'

import chinaJson from '@/assets/json/china.json'
  
  const isFullscreen = ref(false)
  const currentDateTime = ref('')
  let timer = null
  
  const updateDateTime = () => {
    const now = new Date()
    const year = now.getFullYear()
    const month = (now.getMonth() + 1).toString().padStart(2, '0')
    const day = now.getDate().toString().padStart(2, '0')
    const hours = now.getHours().toString().padStart(2, '0')
    const minutes = now.getMinutes().toString().padStart(2, '0')
    const seconds = now.getSeconds().toString().padStart(2, '0')
    currentDateTime.value = `${year}年${month}月${day}日 ${hours}:${minutes}:${seconds}`
  }
  
  const statCards = ref([
    { label: '辖区户数', value: 20000 },
    { label: '建档人数', value: 136 },
    { label: '签约总数', value: 0 },
    { label: '中心筛查', value: 7 },
    { label: '干预调理', value: 3 },
    { label: '转诊', value: 0 },
    { label: '急救', value: 0 }
  ])
  
  const diseaseStats = ref([
    { name: '冠心病', value: 7 },
    { name: '肿瘤', value: 2 },
    { name: '六高人群', value: 21 },
    { name: '脑卒中', value: 3 }
  ])
  
  const checkRates = ref([
    { name: '高尿酸', rate: 10 },
    { name: '血脂', rate: 20 },
    { name: '高血压', rate: 30 },
    { name: '高血糖', rate: 40 }
  ])
  
  // echarts refs
  const mapRef = ref(null)
  const agePieRef = ref(null)
  const needBarRef = ref(null)
  const yearLineRef = ref(null)
  const deptBarRef = ref(null)
  
  const renderCharts = () => {
    // 地图
    const mapChart = echarts.init(mapRef.value)
    echarts.registerMap('china', chinaJson)

    mapChart.setOption({
      title: { show: false },
      tooltip: {},
      geo: {
        map: 'china',
        roam: false,
        itemStyle: {
          areaColor: '#0f3460',
          borderColor: '#7ec6ff'
        },
        emphasis: {
          areaColor: '#00d4ff'
        }
      }
    })
  
    // 年龄分布饼图
    const pieChart = echarts.init(agePieRef.value)
    pieChart.setOption({
      tooltip: { trigger: 'item' },
      series: [{
        type: 'pie',
        radius: ['40%', '70%'],
        data: [
          { value: 84.25, name: '20-45岁' },
          { value: 13.39, name: '45-65岁' },
          { value: 2.36, name: '65岁以上' }
        ],
        label: { color: '#fff' }
      }]
    })
  
    // 健康需求柱状图
    const needBar = echarts.init(needBarRef.value)
    needBar.setOption({
      xAxis: { type: 'category', data: ['体检', '随访', '慢病管理'] },
      yAxis: { type: 'value' },
      series: [{
        data: [11, 3, 2],
        type: 'bar',
        itemStyle: { color: '#00d4ff' }
      }]
    })
  
    // 年度分布折线图
    const yearLine = echarts.init(yearLineRef.value)
    yearLine.setOption({
      xAxis: { type: 'category', data: ['2021', '2022', '2023', '2024', '2025'] },
      yAxis: { type: 'value' },
      series: [{
        data: [100, 120, 150, 180, 200],
        type: 'line',
        smooth: true,
        itemStyle: { color: '#ffc107' }
      }]
    })
  
    // 医院年度监测数排名
    const deptBar = echarts.init(deptBarRef.value)
    deptBar.setOption({
      yAxis: { type: 'category', data: ['医院A', '医院B', '医院C'] },
      xAxis: { type: 'value' },
      series: [{
        data: [120, 90, 60],
        type: 'bar',
        itemStyle: { color: '#7ec6ff' }
      }]
    })
  }
  
  const toggleFullScreen = async () => {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen()
      isFullscreen.value = true
    } else {
      await document.exitFullscreen()
      isFullscreen.value = false
    }
  }
  
  onMounted(() => {
    updateDateTime()
    timer = setInterval(updateDateTime, 1000)
    renderCharts()
    window.addEventListener('resize', () => {
      echarts.getInstanceByDom(mapRef.value)?.resize()
      echarts.getInstanceByDom(agePieRef.value)?.resize()
      echarts.getInstanceByDom(needBarRef.value)?.resize()
      echarts.getInstanceByDom(yearLineRef.value)?.resize()
      echarts.getInstanceByDom(deptBarRef.value)?.resize()
    })
  })
  
  onUnmounted(() => {
    if (timer) clearInterval(timer)
  })
  </script>
  
  <style scoped>
  .dashboard2-container {
    width: 100vw;
    height: 100vh;
    display: flex;
    flex-direction: column;
    color: #fff;
    overflow: hidden;
    background: #0a141f url(../assets/images/dashboard-2-bg.png) no-repeat top center;
  }
  .dashboard2-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: 90px;
    padding: 0 40px;
    background: linear-gradient(90deg, #0f3460 0%, #102a5a 100%);
    border-bottom: 2px solid #00d4ff;
  }
  .header-left {
    display: flex;
    flex-direction: column;
    justify-content: center;
  }
  .dashboard2-title {
    font-size: 2em;
    font-weight: bold;
    color: #00d4ff;
    margin-bottom: 8px;
    text-shadow: 0 0 10px #00d4ff;
  }
  .dashboard2-datetime {
    font-size: 1.1em;
    color: #7ec6ff;
  }
  .header-center {
    display: flex;
    gap: 24px;
  }
  .stat-card {
    background: rgba(0, 212, 255, 0.08);
    border: 1px solid #00d4ff;
    border-radius: 8px;
    padding: 10px 18px;
    min-width: 110px;
    text-align: center;
    box-shadow: 0 0 8px #00d4ff33;
  }
  .stat-label {
    font-size: 1em;
    color: #7ec6ff;
  }
  .stat-value {
    font-size: 1.5em;
    font-weight: bold;
    color: #fff;
    margin-top: 4px;
  }
  .header-right {
    display: flex;
    align-items: center;
  }
  .fullscreen-icon {
    font-size: 2em;
    color: #7ec6ff;
    cursor: pointer;
    transition: color 0.2s;
  }
  .fullscreen-icon:hover {
    color: #fff;
  }
  .dashboard2-main {
    flex: 1 1 0%;
    display: flex;
    flex-direction: row;
    padding: 18px 24px 0 24px;
    gap: 18px;
    min-height: 0;
  }
  .main-left, .main-right {
    width: 320px;
    display: flex;
    flex-direction: column;
    gap: 18px;
    min-width: 0;
  }
  .main-center {
    flex:  1 0%;
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 0;
  }
  .china-map {
    width: 100%;
    height: 100%;
  }
  .module-card {
    background: rgba(15, 52, 96, 0.7);
    border: 1px solid #00d4ff;
    border-radius: 10px;
    padding: 18px 16px;
    box-shadow: 0 0 8px #00d4ff22;
  }
  .module-title {
    font-size: 1.1em;
    color: #00d4ff;
    font-weight: bold;
    margin-bottom: 12px;
  }
  .disease-list, .rate-list {
    list-style: none;
    padding: 0;
    margin: 0;
  }
  .disease-list li, .rate-list li {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;
    font-size: 1em;
  }
  .disease-value {
    color: #ffc107;
    font-weight: bold;
  }
  .rate-bar-bg {
    flex: 1;
    height: 8px;
    background: #102a5a;
    border-radius: 4px;
    margin: 0 10px;
    overflow: hidden;
  }
  .rate-bar {
    height: 100%;
    background: linear-gradient(90deg, #00ff9d, #00d4ff);
    border-radius: 4px;
    transition: width 0.5s;
  }
  .rate-value {
    color: #00ff9d;
    min-width: 36px;
    text-align: right;
  }
  .pie-chart, .bar-chart {
    width: 100%;
    height: 180px;
  }
  .dashboard2-footer {
    display: flex;
    flex-direction: row;
    gap: 18px;
    padding: 12px 24px 18px 24px;
    background: rgba(15, 52, 96, 0.7);
    border-top: 2px solid #00d4ff;
  }
  .footer-chart {
    flex: 1 1 0%;
    height: 180px;
    background: #0f3460;
    border-radius: 10px;
    box-shadow: 0 0 8px #00d4ff22;
  }
  </style>
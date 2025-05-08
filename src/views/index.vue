<template>
  <el-container class="app-container home">
      <el-main>
          <!-- 关键指标 -->
          <el-row :gutter="20" class="metric-row">
              <el-col :xs="24" :sm="12" :md="6">
                  <el-card class="metric-card">
                      <div class="metric-value">
                          <count-up :end-val="metrics.totalUsers" :duration="2.5" :decimals="0" />
                      </div>
                      <div class="metric-label">系统总用户数</div>
                  </el-card>
              </el-col>
              <el-col :xs="24" :sm="12" :md="6">
                  <el-card class="metric-card">
                      <div class="metric-value">
                          <count-up :end-val="metrics.newUsersToday" :duration="2.5" :decimals="0" />
                      </div>
                      <div class="metric-label">今日新增用户</div>
                      <div class="metric-change" :class="metrics.newUserChange >= 0 ? 'positive' : 'negative'">
                          较昨日 {{ metrics.newUserChange >= 0 ? '+' : '' }}<count-up :end-val="parseFloat(metrics.newUserChange)" :duration="2.5" :decimals="2" />%
                      </div>
                  </el-card>
              </el-col>
              <el-col :xs="24" :sm="12" :md="6">
                  <el-card class="metric-card">
                      <div class="metric-value">
                          <count-up :end-val="metrics.totalCheckups" :duration="2.5" :decimals="0" />
                      </div>
                      <div class="metric-label">总体检数</div>
                  </el-card>
              </el-col>
              <el-col :xs="24" :sm="12" :md="6">
                  <el-card class="metric-card">
                      <div class="metric-value">
                          <count-up :end-val="metrics.todayCheckups" :duration="2.5" :decimals="0" />
                      </div>
                      <div class="metric-label">今日体检数</div>
                  </el-card>
              </el-col>
          </el-row>

          <!-- 图表展示 -->
          <el-row :gutter="20">
              <el-col :xs="24" :sm="24" :md="8">
                  <el-card>
                      <template #header>性别分布</template>
                      <div ref="genderChartRef" class="chart-container"></div>
                  </el-card>
              </el-col>
              <el-col :xs="24" :sm="24" :md="8">
                  <el-card>
                      <template #header>年龄分布</template>
                      <div ref="ageChartRef" class="chart-container"></div>
                  </el-card>
              </el-col>
              <el-col :xs="24" :sm="24" :md="8">
                  <el-card>
                      <template #header>热门体检项目</template>
                      <div ref="itemChartRef" class="chart-container"></div>
                  </el-card>
              </el-col>
          </el-row>

          <!-- 三高统计 -->
          <el-card>
              <template #header>三高人群统计</template>
              <el-table :data="highRiskStats" style="width: 100%">
                  <el-table-column prop="name" label="指标"></el-table-column>
                  <el-table-column prop="count" label="人数"></el-table-column>
                  <el-table-column prop="percentage" label="占比 (%)"></el-table-column>
              </el-table>
          </el-card>

          <!-- 其他统计信息 -->
          <el-card>
              <template #header>其他汇总信息</template>
              <el-descriptions title="" :column="2" border>
                  <el-descriptions-item label="平均体检完成时间">{{ otherStats.avgCompletionTime }} 分钟</el-descriptions-item>
                  <el-descriptions-item label="报告异常率">{{ otherStats.abnormalRate }} %</el-descriptions-item>
                  <el-descriptions-item label="待处理报告数">{{ otherStats.pendingReports }}</el-descriptions-item>
                  <el-descriptions-item label="已归档报告数">{{ otherStats.archivedReports }}</el-descriptions-item>
              </el-descriptions>
          </el-card>

      </el-main>
  </el-container>
</template>

<script setup name="Index">
import { ref, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'

// 引入CountUp组件
import CountUp from './components/CountUp.vue'

import { getUserHealthsStatistics, getUserAgeStatistics, getUserGenderStatistics } from '@/api/health/user_healths_statistics'

const metrics = ref({
  totalUsers: 0,
  newUsersToday: 0,
  newUserChange: 0, // Positive percentage
  totalCheckups: 0,
  todayCheckups: 0
});

const highRiskStats = ref([
  { name: '高血压', count: 1850, percentage: 11.8 },
  { name: '高血脂', count: 2105, percentage: 13.4 },
  { name: '高血糖', count: 1530, percentage: 9.8 },
]);

const otherStats = ref({
  avgCompletionTime: 45,
  abnormalRate: 8.5,
  pendingReports: 55,
  archivedReports: 89485
});

const ageChartData = ref(
 [ 0,0,0,0,0,0]
)

const genderChartData = ref(
  [
    { value: 0, name: '男性' },
    { value: 0, name: '女性' },
    { value: 0, name: '未知' }
  ]
)

let genderChart = null
let ageChart = null
let itemChart = null

const genderChartRef = ref(null)
const ageChartRef = ref(null)
const itemChartRef = ref(null)

const initCharts = () => {
  // 性别分布图
  genderChart = echarts.init(genderChartRef.value)
  genderChart.setOption({
    tooltip: {
      trigger: 'item'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [{
      type: 'pie',
      radius: '50%',
      data: genderChartData.value,
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: 'rgba(0, 0, 0, 0.5)'
        }
      }
    }]
  })

  // 年龄分布图
  ageChart = echarts.init(ageChartRef.value)
  ageChart.setOption({
    tooltip: {
      trigger: 'axis',
      formatter: '{b}: {c}人'
    },
    grid: {
      left: '2%', 
      right: '2%',
      bottom: '2%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ['0-18', '19-30', '31-45', '46-60', '61-75', '75+']
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: '{value}',
        margin: 16  // 增加标签与轴线的距离
      }
    },
    series: [{
      data: ageChartData.value,
      type: 'bar',
      showBackground: true,
      backgroundStyle: {
        color: 'rgba(180, 180, 180, 0.2)'
      }
    }]
  })

  // 热门体检项目图
  itemChart = echarts.init(itemChartRef.value)
  itemChart.setOption({
    tooltip: {
      trigger: 'axis'
    },
    xAxis: {
      type: 'value'
    },
    yAxis: {
      type: 'category',
      data: ['血压', '血常规', '尿常规', '视力', '心电图', 'B超']
    },
    series: [{
      type: 'bar',
      data: [8500, 7800, 7500, 6900, 6500, 6200]
    }]
  })
}

// 监听窗口大小变化
const handleResize = () => {
  genderChart?.resize()
  ageChart?.resize()
  itemChart?.resize()
}

function getHealthsStatistics() {
  getUserHealthsStatistics().then(res => {
    const statistics = res.data
    metrics.value.totalUsers = statistics.userCount
    metrics.value.newUsersToday = statistics.todayNewUserCount
    metrics.value.newUserChange = (statistics.newUserRatio * 100).toFixed(2)
    metrics.value.totalCheckups = statistics.medicalCount
    metrics.value.todayCheckups = statistics.todayNewMedicalCount
  })
}

function getAgeStatistics() {
  getUserAgeStatistics().then(res => {
    const statistics = res.data
    const age0_18 = statistics.age0_18
    const age19_30 = statistics.age19_30
    const age31_45 = statistics.age31_45
    const age46_60 = statistics.age46_60
    const age61_75 = statistics.age61_75
    const age75Plus = statistics.age75Plus

    ageChartData.value = [ age0_18, age19_30, age31_45, age46_60, age61_75, age75Plus]
    if (ageChart) {
      ageChart.setOption({
        series: [{
          data: ageChartData.value
        }]
      })
    }
  })
}

function getGenderStatistics() {
  getUserGenderStatistics().then(res => {
    const statistics = res.data
    const maleCount = statistics.maleCount
    const femaleCount = statistics.femaleCount
    const unknownCount = statistics.unknownCount
    if (genderChart) {
      genderChart.setOption({
        series: [{
          data: [
            { value: maleCount, name: '男性' },
            { value: femaleCount, name: '女性' },
            { value: unknownCount, name: '未知' }
          ]
        }]
      })
    }
  })
}

getHealthsStatistics()
getAgeStatistics()
getGenderStatistics()

onMounted(() => {
  initCharts()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  genderChart?.dispose()
  ageChart?.dispose()
  itemChart?.dispose()
})
</script>

<style scoped>
.chart-container {
  height: 300px;
  width: 100%;
}
.el-card {
  margin-bottom: 20px;
}
.metric-row {
  margin-bottom: 20px;
}

.metric-row .el-col {
  margin-bottom: 20px;
  height: 100%;
}

.metric-card {
  height: 100%;
  margin-bottom: 0;
}

.metric-card :deep(.el-card__body) {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 150px;
  padding: 20px;
}
.metric-value {
  font-size: 2.5em;
  font-weight: bold;
  color: #303133;
  margin-bottom: 5px;
  display: flex;
  justify-content: center;
  align-items: center;
}
.metric-label {
  font-size: 0.9em;
  color: #606266;
  margin-bottom: 10px;
}
.metric-change {
  font-size: 0.8em;
  color: #909399;
  display: flex;
  align-items: center;
  justify-content: center;
}
.positive {
  color: #67C23A;
}
.negative {
  color: #F56C6C;
}
.chart-container {
  position: relative;
  height: 300px;
  width: 100%;
}
.el-table th, .el-table td {
  text-align: center;
}

</style>
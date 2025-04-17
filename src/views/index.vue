<template>
  <el-container class="app-container home">
      <el-main>
          <!-- 关键指标 -->
          <el-row :gutter="20" class="metric-row">
              <el-col :xs="24" :sm="12" :md="6">
                  <el-card class="metric-card">
                      <div class="metric-value">{{ metrics.totalUsers }}</div>
                      <div class="metric-label">系统总用户数</div>
                  </el-card>
              </el-col>
              <el-col :xs="24" :sm="12" :md="6">
                  <el-card class="metric-card">
                      <div class="metric-value">{{ metrics.newUsersToday }}</div>
                      <div class="metric-label">今日新增用户</div>
                      <div class="metric-change" :class="metrics.newUserChange >= 0 ? 'positive' : 'negative'">
                          较上月 {{ metrics.newUserChange >= 0 ? '+' : '' }}{{ metrics.newUserChange }}%
                      </div>
                  </el-card>
              </el-col>
              <el-col :xs="24" :sm="12" :md="6">
                  <el-card class="metric-card">
                      <div class="metric-value">{{ metrics.totalCheckups }}</div>
                      <div class="metric-label">总体检数</div>
                  </el-card>
              </el-col>
              <el-col :xs="24" :sm="12" :md="6">
                  <el-card class="metric-card">
                      <div class="metric-value">{{ metrics.todayCheckups }}</div>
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

const metrics = ref({
  totalUsers: 15678,
  newUsersToday: 120,
  newUserChange: 5.2, // Positive percentage
  totalCheckups: 89540,
  todayCheckups: 350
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
      data: [
        { value: 45, name: '男性' },
        { value: 53, name: '女性' },
        { value: 2, name: '未知' }
      ],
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
      formatter: '{b}: {c}%'
    },
    xAxis: {
      type: 'category',
      data: ['0-18', '19-35', '36-50', '51-65', '65+']
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: '{value}%'
      }
    },
    series: [{
      data: [5, 35, 40, 15, 5],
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
}
.metric-label {
  font-size: 0.9em;
  color: #606266;
  margin-bottom: 10px;
}
.metric-change {
  font-size: 0.8em;
  color: #909399;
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
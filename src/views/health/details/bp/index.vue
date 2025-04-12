<template>
  <el-container class="container">
    <!-- 头部信息 -->
    <el-header class="header">
      <div style="display: flex; justify-content: end; align-items: center; margin-bottom: 10px;">
        <el-text class="text-muted">检测时间：{{ checkTime }}</el-text>
      </div>
    </el-header>

    <el-main>
      <!-- 用户基本信息 -->
      <UserInfoCard :user-info="userInfo" style="margin-bottom: 20px;" />
      
      <!-- 其他内容 -->
      <el-row :gutter="20" style="margin-bottom: 20px;">
        <el-col :span="8" v-for="item in indicators" :key="item.name">
          <el-card class="text-center">
            <template #header>
              <div class="card-header">
                <span>{{ item.name }}</span>
              </div>
            </template>
            <div style="text-align: center;">
              <h1 style="font-size: 3rem; margin: 10px 0;">{{ item.value }}</h1>
              <span>{{ item.unit }}</span>
              <el-tag type="success" style="margin-left: 10px">{{ item.status }}</el-tag>
            </div>
          </el-card>
        </el-col>
      </el-row>
  
      <!-- 参考范围 -->
      <el-card style="margin-bottom: 20px;">
        <template #header>
          <div class="card-header">
            <span>参考范围</span>
          </div>
        </template>
        <el-table :data="referenceData" border style="width: 100%" :cell-style="{ textAlign: 'center' }">
          <el-table-column prop="index" label="指标" width="150">
            <template #default="scope">
              <span style="font-weight: bold">{{ scope.row.index }}</span>
            </template>
          </el-table-column>
          <el-table-column label="参考范围" width="400">
            <template #default="scope">
              <el-row justify="space-around" align="middle">
                <el-col :span="8">
                  <el-tag type="danger" effect="dark">{{ scope.row.low }}</el-tag>
                </el-col>
                <el-col :span="8">
                  <el-tag type="success" effect="dark">{{ scope.row.normal }}</el-tag>
                </el-col>
                <el-col :span="8">
                  <el-tag type="danger" effect="dark">{{ scope.row.high }}</el-tag>
                </el-col>
              </el-row>
            </template>
          </el-table-column>
          <el-table-column label="说明">
            <template #default="scope">
              <el-text type="info">{{ scope.row.description }}</el-text>
            </template>
          </el-table-column>
        </el-table>
        <div style="margin-top: 20px; background-color: var(--el-fill-color-light); padding: 15px; border-radius: 4px;">
          <el-text type="info">
            <el-icon style="vertical-align: middle; margin-right: 8px;"><Warning /></el-icon>
            <span style="font-weight: bold">测量建议：</span>
            {{ measurementAdvice }}
          </el-text>
        </div>
      </el-card>
  
      <!-- 趋势图 -->
      <el-card style="margin-bottom: 20px;">
        <template #header>
          <div class="card-header">
            <span>历史趋势（近10次）</span>
          </div>
        </template>
        <TrendChart :data="chartData" />
      </el-card>
  
      <!-- AI 建议 -->
      <el-card>
        <template #header>
          <div class="card-header">
            <span>AI 健康建议</span>
          </div>
        </template>
        <el-alert
          title="总体评估"
          type="info"
          :description="aiEvaluation"
          :closable="false"
          show-icon>
        </el-alert>
        <div style="margin-top: 20px;">
          <h6>具体建议：</h6>
          <el-card shadow="never" v-for="(item, index) in suggestions" :key="index">
            <el-icon><Check /></el-icon>
            {{ item }}
          </el-card>
        </div>
      </el-card>
    </el-main>
  </el-container>
</template>

<script setup name="MedicalBpDetail">
import { onMounted, ref } from 'vue'
import { Warning, Check } from '@element-plus/icons-vue'
import TrendChart from '@/components/TrendChart'
import UserInfoCard from '@/components/UserInfoCard'

// 用户信息数据
const userInfo = ref({
  avatar: 'https://placeholder.co/100',
  name: '张三',
  gender: '男',
  age: '35',
  phone: '138****8888',
  address: '北京市朝阳区某某路123号'
})

onMounted(() => {
  console.log('BP Details View mounted')
})

// 检测时间
const checkTime = ref('2024-01-20 09:30')

// 主要指标数据
const indicators = ref([
  { name: '收缩压', value: 120, unit: 'mmHg', status: '正常' },
  { name: '舒张压', value: 80, unit: 'mmHg', status: '正常' },
  { name: '心率', value: 75, unit: '次/分', status: '正常' }
])

// 参考范围数据
const referenceData = ref([
  {
    index: '收缩压',
    low: '< 90 mmHg',
    normal: '90-140 mmHg',
    high: '> 140 mmHg',
    description: '反映心脏收缩时对动脉血管壁的压力'
  },
  {
    index: '舒张压',
    low: '< 60 mmHg',
    normal: '60-90 mmHg',
    high: '> 90 mmHg',
    description: '反映心脏舒张时动脉血管内的压力'
  },
  {
    index: '心率',
    low: '< 60 次/分',
    normal: '60-100 次/分',
    high: '> 100 次/分',
    description: '反映心脏跳动的频率，每分钟心跳次数'
  }
])

// 测量建议
const measurementAdvice = ref('建议在安静休息5分钟后进行测量，测量时保持正确坐姿，避免测量前剧烈运动或情绪激动。')

// AI 建议
const aiEvaluation = ref('您的血压指标总体处于正常范围内，继续保持良好的生活习惯。')
const suggestions = ref([
  '保持规律作息，每天保证7-8小时充足睡眠',
  '适度运动，建议每周进行3-4次有氧运动',
  '控制饮食，减少高盐、高脂食物的摄入'
])

// 趋势图数据
const chartData = {
  labels: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月'],
  datasets: [{
    label: '收缩压',
    data: [120, 118, 122, 119, 121, 120, 118, 117, 120, 120],
    borderColor: '#FF6384'
  }, {
    label: '舒张压',
    data: [80, 78, 82, 79, 81, 80, 78, 77, 80, 80],
    borderColor: '#36A2EB'
  }, {
    label: '心率',
    data: [75, 73, 77, 74, 76, 75, 73, 72, 75, 75],
    borderColor: '#4BC0C0'
  }]
}

// 删除原来的 trendChart ref 和 onMounted 相关代码
</script>

<style scoped>
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}
.header {
  padding: 20px 0;
}
.text-center {
  text-align: center;
}
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.el-card {
  margin-bottom: 15px;
}
</style>
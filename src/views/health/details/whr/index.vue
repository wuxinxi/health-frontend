<template>
  <el-container class="app-container">
    <el-header style="height: 20px;">
      <div style="display: flex; justify-content: end; align-items: center;">
        <el-text class="text-muted">检测时间：{{ checkTime }}</el-text>
      </div>
    </el-header>

    <el-main>
      <UserInfoCard :user-info="userInfo" style="margin-bottom: 20px;" />
      
      <!-- 腰臀比指标 -->
      <el-card class="mb-4">
        <template #header>
          <div class="card-header">
            <span>身体指标</span>
          </div>
        </template>
        <el-row :gutter="20">
          <el-col :span="8" v-for="item in whrIndicators" :key="item.name">
            <el-card class="text-center">
              <div style="text-align: center;">
                <div class="indicator-name">{{ item.name }}</div>
                <h2 style="margin: 10px 0;">{{ item.value }} {{ item.unit }}</h2>
                <StatusTag 
                  :value="item.value"
                  :ranges="getRange(item.name)"
                  style="margin-left: 10px"/>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </el-card>
  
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
          title="AI建议"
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

<script setup name="MedicalWhrDetail">
import { onMounted, ref, reactive } from 'vue'
import { Warning, Check } from '@element-plus/icons-vue'
import TrendChart from '@/components/TrendChart'
import UserInfoCard from '@/components/UserInfoCard'
import StatusTag from '@/components/StatusTag'

import { getArchiveById } from "@/api/health/archive";
import { getInfoByCheckupId, getListByLatest } from "@/api/health/whr";

import { useRoute } from 'vue-router'
const route = useRoute()

const userInfo = ref({
  avatar: 'https://placeholder.co/100',
  name: '',
  gender: -1,
  birthday: null,
  selfPhone: '',
  address: ''
})

const checkTime = ref('')

// 腰臀比指标
const whrIndicators = ref([
  { name: '腰围', value: 0, key: 'waistLine', unit: 'cm' },
  { name: '臀围', value: 0, key: 'hipLine', unit: 'cm' },
  { name: '腰臀比', value: 0, key: 'ratio', unit: '' }
])

onMounted(() => {
  const stateMeta = history.state
  const checkupId = route.params.id
  const userId = stateMeta.userId
  const archiveId = stateMeta.archiveId
  getArchiveInfo(userId)
  getWhrInfo(checkupId)
  const query = {archiveId: archiveId}
  getWhrListByLatest(query)
})

function getArchiveInfo(userId) {
  getArchiveById(userId).then((response) => {
    userInfo.value = response.data
  })
}

function getWhrInfo(checkupId) {
  getInfoByCheckupId(checkupId).then((response) => {
    const whrInfo = response.data
    checkTime.value = whrInfo.measuredAt
    aiEvaluation.value = whrInfo.aiSuggestion
    
    // 更新腰臀比指标
    whrIndicators.value.forEach(indicator => {
      indicator.value = whrInfo[indicator.key]
    })
  })
}

function getWhrListByLatest(query) {
  getListByLatest(query).then((response) => {
    const whrList = response.rows
    chartData.labels = whrList.map(item => item.measuredAt)
    // 更新三个指标的历史数据
    chartData.datasets[0].data = whrList.map(item => item.waistLine)
    chartData.datasets[1].data = whrList.map(item => item.hipLine)
    chartData.datasets[2].data = whrList.map(item => item.ratio)
  })
}

const getRange = (name) => {
  switch(name) {
    case '腰围':
      return {
        normal: [70, 85]  // 这里的范围需要根据实际情况调整
      }
    case '臀围':
      return {
        normal: [90, 100]  // 这里的范围需要根据实际情况调整
      }
    case '腰臀比':
      return {
        normal: [0.75, 0.85]  // 这里的范围需要根据实际情况调整
      }
    default:
      return {
        normal: [0, 100]
      }
  }
}

const referenceData = ref([
  {
    index: '腰围',
    low: '< 70',
    normal: '70-85',
    high: '> 85',
    description: '反映腹部脂肪堆积情况'
  },
  {
    index: '臀围',
    low: '< 90',
    normal: '90-100',
    high: '> 100',
    description: '反映臀部发育情况'
  },
  {
    index: '腰臀比',
    low: '< 0.75',
    normal: '0.75-0.85',
    high: '> 0.85',
    description: '反映身体脂肪分布情况'
  }
])

const measurementAdvice = ref('测量时请保持自然站立，测量位置准确，测量时不要屏住呼吸，保持正常呼吸状态。')

const aiEvaluation = ref('')
const suggestions = ref([
  '保持均衡饮食，控制总热量摄入',
  '进行适度的有氧运动和力量训练',
  '保持良好的作息习惯，避免久坐',
  '定期进行体测，关注身体变化'
])

const chartData = reactive({
  labels: [],
  datasets: [
    {
      label: '腰围',
      data: [],
      borderColor: '#FF6384'
    },
    {
      label: '臀围',
      data: [],
      borderColor: '#36A2EB'
    },
    {
      label: '腰臀比',
      data: [],
      borderColor: '#4BC0C0'
    }
  ]
})
</script>

<style scoped>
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
.indicator-name {
  font-size: 14px;
  color: #606266;
}
</style>
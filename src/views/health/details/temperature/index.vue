<template>
  <el-container class="app-container">
    <el-header style="height: 20px;">
      <div style="display: flex; justify-content: end; align-items: center;">
        <el-text class="text-muted">检测时间：{{ checkTime }}</el-text>
      </div>
    </el-header>

    <el-main>
      <UserInfoCard :user-info="userInfo" style="margin-bottom: 20px;" />
      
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
              <StatusTag 
                :value="item.value"
                :ranges="getRange(item.name)"
                style="margin-left: 10px"/>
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

<script setup name="MedicalTemperatureDetail">
import { onMounted, ref, reactive } from 'vue'
import { Warning, Check } from '@element-plus/icons-vue'
import TrendChart from '@/components/TrendChart'
import UserInfoCard from '@/components/UserInfoCard'
import StatusTag from '@/components/StatusTag'

import { getArchiveById } from "@/api/health/archive";
import { getTemperatureByCheckupId, listTemperatureByLatest } from "@/api/health/temperature";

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

onMounted(() => {
  const stateMeta = history.state
  const checkupId = route.params.id
  const userId = stateMeta.userId
  const archiveId = stateMeta.archiveId
  getArchiveInfo(userId)
  getTemperatureInfo(checkupId)
  const query = {archiveId: archiveId}
  getTemperatureListByLatest(query)
})

function getArchiveInfo(userId) {
  getArchiveById(userId).then((response) => {
    userInfo.value = response.data
  })
}

function getTemperatureInfo(checkupId) {
  getTemperatureByCheckupId(checkupId).then((response) => {
    const tempInfo = response.data
    checkTime.value = tempInfo.measuredAt
    aiEvaluation.value = tempInfo.aiSuggestion
    indicators.value[0].value = tempInfo.temperature
  })
}

function getTemperatureListByLatest(query) {
  listTemperatureByLatest(query).then((response) => {
    const tempList = response.rows
    chartData.labels = tempList.map(item => item.measuredAt)
    chartData.datasets[0].data = tempList.map(item => item.temperature)
  })
}

const checkTime = ref('')

const indicators = ref([
  { name: '体温', value: 0, unit: '°C', status: '未知' }
])

const getRange = (name) => {
  switch(name) {
    case '体温':
      return {
        normal: [36.3, 37.2]
      }
    default:
      return {
        normal: [0, 100]
      }
  }
}

const referenceData = ref([
  {
    index: '体温',
    low: '< 36.3°C',
    normal: '36.3-37.2°C',
    high: '> 37.2°C',
    description: '反映人体核心温度，是重要的生命体征指标'
  }
])

const measurementAdvice = ref('建议在休息状态下测量，避免剧烈运动后立即测量。测量部位保持干燥清洁，确保温度计正确放置。')

const aiEvaluation = ref('')
const suggestions = ref([
  '保持规律作息，注意保暖',
  '适度运动，增强体质',
  '如有发热症状，及时就医'
])

const chartData = reactive({
  labels: [],
  datasets: [{
    label: '体温',
    data: [],
    borderColor: '#FF6384'
  }]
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
</style>
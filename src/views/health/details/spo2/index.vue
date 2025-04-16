<template>
  <el-container class="app-container">
    <el-header style="height: 20px;">
      <div style="display: flex; justify-content: end; align-items: center;">
        <el-text class="text-muted">检测时间：{{ checkTime }}</el-text>
      </div>
    </el-header>

    <el-main>
      <UserInfoCard :user-info="userInfo" style="margin-bottom: 20px;" />
      
      <!-- 血氧指标 -->
      <el-card class="mb-4">
        <template #header>
          <div class="card-header">
            <span>血氧指标</span>
          </div>
        </template>
        <el-row :gutter="20">
          <el-col :span="12" v-for="item in spo2Indicators" :key="item.name">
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
        <!-- <el-alert
          title="AI建议"
          type="info"
          :description="aiEvaluation"
          :closable="false"
          show-icon>
        </el-alert> -->
        <MarkdownViewer :content="aiEvaluation" />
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

<script setup name="MedicalSpo2Detail">
import { onMounted, ref, reactive } from 'vue'
import { Warning, Check } from '@element-plus/icons-vue'
import TrendChart from '@/components/TrendChart'
import UserInfoCard from '@/components/UserInfoCard'
import StatusTag from '@/components/StatusTag'

import { getArchiveById } from "@/api/health/archive";
import { getInfoByCheckupId, getListByLatest } from "@/api/health/spo2";

import { useRoute } from 'vue-router'
const route = useRoute()

import MarkdownViewer from '@/components/MarkdownViewer'

const userInfo = ref({
  avatar: 'https://placeholder.co/100',
  name: '',
  gender: -1,
  birthday: null,
  selfPhone: '',
  address: ''
})

const checkTime = ref('')

// 血氧指标
const spo2Indicators = ref([
  { name: '血氧饱和度', value: 0, key: 'bloodOxygenSaturation', unit: '%' },
  { name: '心率', value: 0, key: 'heartRate', unit: 'bpm' }
])

onMounted(() => {
  const stateMeta = history.state
  const checkupId = route.params.id
  const userId = stateMeta.userId
  const archiveId = stateMeta.archiveId
  getArchiveInfo(archiveId)
  getSpo2Info(checkupId)
  const query = {archiveId: archiveId}
  getSpo2ListByLatest(query)
})

function getArchiveInfo(archiveId) {
  getArchiveById(archiveId).then((response) => {
    userInfo.value = response.data
  })
}

function getSpo2Info(checkupId) {
  getInfoByCheckupId(checkupId).then((response) => {
    const spo2Info = response.data
    checkTime.value = spo2Info.measuredAt
    aiEvaluation.value = spo2Info.aiSuggestion
    
    // 更新血氧指标
    spo2Indicators.value.forEach(indicator => {
      indicator.value = spo2Info[indicator.key]
    })
  })
}

function getSpo2ListByLatest(query) {
  getListByLatest(query).then((response) => {
    const spo2List = response.rows
    chartData.labels = spo2List.map(item => item.measuredAt)
    // 更新两个指标的历史数据
    chartData.datasets[0].data = spo2List.map(item => item.bloodOxygenSaturation)
    chartData.datasets[1].data = spo2List.map(item => item.heartRate)
  })
}

const getRange = (name) => {
  switch(name) {
    case '血氧饱和度':
      return { normal: [95, 100] }
    case '心率':
      return { normal: [60, 100] }
    default:
      return { normal: [0, 100] }
  }
}

const referenceData = ref([
  {
    index: '血氧饱和度',
    low: '< 95%',
    normal: '95-100%',
    high: '-',
    description: '反映血液中携带氧气的能力'
  },
  {
    index: '心率',
    low: '< 60',
    normal: '60-100',
    high: '> 100',
    description: '反映心脏跳动的频率'
  }
])

const measurementAdvice = ref('测量时保持安静，避免剧烈运动后立即测量，手指要保持清洁干燥。')

const aiEvaluation = ref('')
const suggestions = ref([
  '保持规律作息，确保充足睡眠',
  '适度运动，增强心肺功能',
  '保持良好的生活习惯，避免吸烟',
  '如有不适及时就医'
])

const chartData = reactive({
  labels: [],
  datasets: [
    {
      label: '血氧饱和度',
      data: [],
      borderColor: '#FF6384'
    },
    {
      label: '心率',
      data: [],
      borderColor: '#36A2EB'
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
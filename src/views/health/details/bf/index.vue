<template>
  <el-container class="app-container">
    <el-header style="height: 20px;">
      <div style="display: flex; justify-content: end; align-items: center;">
        <el-text class="text-muted">检测时间：{{ checkTime }}</el-text>
      </div>
    </el-header>

    <el-main>
      <UserInfoCard :user-info="userInfo" style="margin-bottom: 20px;" />
      
      <!-- 血脂指标 -->
      <el-card class="mb-4">
        <template #header>
          <div class="card-header">
            <span>血脂指标</span>
          </div>
        </template>
        <el-row :gutter="20">
          <el-col :span="6" v-for="item in lipidIndicators" :key="item.name">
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

<script setup name="MedicalBfDetail">
import { onMounted, ref, reactive } from 'vue'
import { Warning, Check } from '@element-plus/icons-vue'
import TrendChart from '@/components/TrendChart'
import UserInfoCard from '@/components/UserInfoCard'
import StatusTag from '@/components/StatusTag'

import { getArchiveById } from "@/api/health/archive";
import { getInfoByCheckupId, getListByLatest } from "@/api/health/bf";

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

// 血脂指标
const lipidIndicators = ref([
  { name: '总胆固醇', value: 0, key: 'cholesterol', unit: 'mmol/L' },
  { name: 'HDL', value: 0, key: 'hdl', unit: 'mmol/L' },
  { name: 'LDL', value: 0, key: 'ldl', unit: 'mmol/L' },
  { name: '甘油三酯', value: 0, key: 'trig', unit: 'mmol/L' }
])

onMounted(() => {
  const stateMeta = history.state
  const checkupId = route.params.id
  const userId = stateMeta.userId
  const archiveId = stateMeta.archiveId
  getArchiveInfo(userId)
  getBfInfo(checkupId)
  const query = {archiveId: archiveId}
  getBfListByLatest(query)
})

function getArchiveInfo(userId) {
  getArchiveById(userId).then((response) => {
    userInfo.value = response.data
  })
}

function getBfInfo(checkupId) {
  getInfoByCheckupId(checkupId).then((response) => {
    const lipidsInfo = response.data
    checkTime.value = lipidsInfo.measuredAt
    aiEvaluation.value = lipidsInfo.aiSuggestion
    
    // 更新血脂指标
    lipidIndicators.value.forEach(indicator => {
      indicator.value = lipidsInfo[indicator.key]
    })
  })
}

function getBfListByLatest(query) {
  getListByLatest(query).then((response) => {
    const lipidsList = response.rows
    chartData.labels = lipidsList.map(item => item.measuredAt)
    // 更新四个指标的历史数据
    chartData.datasets[0].data = lipidsList.map(item => item.cholesterol)
    chartData.datasets[1].data = lipidsList.map(item => item.hdl)
    chartData.datasets[2].data = lipidsList.map(item => item.ldl)
    chartData.datasets[3].data = lipidsList.map(item => item.trig)
  })
}

const getRange = (name) => {
  switch(name) {
    case '总胆固醇':
      return {
        normal: [3.1, 5.7]
      }
    case 'HDL':
      return {
        normal: [1.0, 2.0]
      }
    case 'LDL':
      return {
        normal: [0, 3.4]
      }
    case '甘油三酯':
      return {
        normal: [0.4, 1.7]
      }
    default:
      return {
        normal: [0, 100]
      }
  }
}

const referenceData = ref([
  {
    index: '总胆固醇',
    low: '< 3.1',
    normal: '3.1-5.7',
    high: '> 5.7',
    description: '反映血液中胆固醇的总量'
  },
  {
    index: 'HDL',
    low: '< 1.0',
    normal: '1.0-2.0',
    high: '> 2.0',
    description: '高密度脂蛋白胆固醇，俗称"好胆固醇"'
  },
  {
    index: 'LDL',
    low: '< 0',
    normal: '0-3.4',
    high: '> 3.4',
    description: '低密度脂蛋白胆固醇，俗称"坏胆固醇"'
  },
  {
    index: '甘油三酯',
    low: '< 0.4',
    normal: '0.4-1.7',
    high: '> 1.7',
    description: '反映血液中脂肪的含量'
  }
])

const measurementAdvice = ref('建议空腹8-12小时后进行检测，避免剧烈运动，保持正常作息，检测前一天避免饮酒。')

const aiEvaluation = ref('')
const suggestions = ref([
  '保持均衡饮食，控制高脂肪食物的摄入',
  '规律运动，每周至少进行3-4次有氧运动',
  '保持良好的作息习惯，避免熬夜',
  '定期进行血脂检查，发现异常及时就医'
])

const chartData = reactive({
  labels: [],
  datasets: [
    {
      label: '总胆固醇',
      data: [],
      borderColor: '#FF6384'
    },
    {
      label: 'HDL',
      data: [],
      borderColor: '#36A2EB'
    },
    {
      label: 'LDL',
      data: [],
      borderColor: '#4BC0C0'
    },
    {
      label: '甘油三酯',
      data: [],
      borderColor: '#FF9F40'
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
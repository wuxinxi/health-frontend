<template>
  <el-container class="app-container">
    <el-header style="height: 20px;">
      <div style="display: flex; justify-content: end; align-items: center;">
        <el-text class="text-muted">检测时间：{{ checkTime }}</el-text>
      </div>
    </el-header>

    <el-main>
      <UserInfoCard :user-info="userInfo" style="margin-bottom: 20px;" />
      
      <!-- 左眼指标 -->
      <el-card class="mb-4">
        <template #header>
          <div class="card-header">
            <span>左眼视力指标</span>
          </div>
        </template>
        <el-row :gutter="20">
          <el-col :span="6" v-for="item in leftEyeIndicators" :key="item.name">
            <el-card class="text-center">
              <div style="text-align: center;">
                <div class="indicator-name">{{ item.name }}</div>
                <h2 style="margin: 10px 0;">{{ item.value }}</h2>
                <StatusTag 
                  :value="item.value"
                  :ranges="getRange(item.name)"
                  style="margin-left: 10px"/>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </el-card>

      <!-- 右眼指标 -->
      <el-card class="mb-4">
        <template #header>
          <div class="card-header">
            <span>右眼视力指标</span>
          </div>
        </template>
        <el-row :gutter="20">
          <el-col :span="6" v-for="item in rightEyeIndicators" :key="item.name">
            <el-card class="text-center">
              <div style="text-align: center;">
                <div class="indicator-name">{{ item.name }}</div>
                <h2 style="margin: 10px 0;">{{ item.value }}</h2>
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

<script setup name="MedicalVisionDetail">
import { onMounted, ref, reactive } from 'vue'
import { Warning, Check } from '@element-plus/icons-vue'
import TrendChart from '@/components/TrendChart'
import UserInfoCard from '@/components/UserInfoCard'
import StatusTag from '@/components/StatusTag'

import { getArchiveById } from "@/api/health/archive";
import { getInfoByCheckupId, getListByLatest } from "@/api/health/vision";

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

// 左眼指标
const leftEyeIndicators = ref([
  { name: '视力', value: 0, key: 'eleft' },
  { name: '球镜', value: 0, key: 'qjsLeft' },
  { name: '柱镜', value: 0, key: 'zdaLeft' },
  { name: '轴角', value: 0, key: 'zjcLeft' }
])

// 右眼指标
const rightEyeIndicators = ref([
  { name: '视力', value: 0, key: 'eright' },
  { name: '球镜', value: 0, key: 'qjsRight' },
  { name: '柱镜', value: 0, key: 'zdaRight' },
  { name: '轴角', value: 0, key: 'zjcRight' }
])

onMounted(() => {
  const stateMeta = history.state
  const checkupId = route.params.id
  const userId = stateMeta.userId
  const archiveId = stateMeta.archiveId
  getArchiveInfo(userId)
  getVisionInfo(checkupId)
  const query = {archiveId: archiveId}
  getVisionListByLatest(query)
})

function getArchiveInfo(userId) {
  getArchiveById(userId).then((response) => {
    userInfo.value = response.data
  })
}

function getVisionInfo(checkupId) {
  getInfoByCheckupId(checkupId).then((response) => {
    const visionInfo = response.data
    console.log(visionInfo)
    checkTime.value = visionInfo.measuredAt
    aiEvaluation.value = visionInfo.aiSuggestion
    
    // 更新左眼指标
    leftEyeIndicators.value.forEach(indicator => {
      indicator.value = visionInfo[indicator.key]
    })
    
    // 更新右眼指标
    rightEyeIndicators.value.forEach(indicator => {
      indicator.value = visionInfo[indicator.key]
    })
  })
}

function getVisionListByLatest(query) {
  getListByLatest(query).then((response) => {
    const visionList = response.rows
    chartData.labels = visionList.map(item => item.measuredAt)
    chartData.datasets[0].data = visionList.map(item => item.eleft)
    chartData.datasets[1].data = visionList.map(item => item.eright)
  })
}

const getRange = (name) => {
  switch(name) {
    case '视力':
      return {
        normal: [4.8, 5.2]
      }
    case '球镜':
      return {
        normal: [-0.5, 0.5]
      }
    case '柱镜':
      return {
        normal: [-0.5, 0.5]
      }
    case '轴角':
      return {
        normal: [0, 180]
      }
    default:
      return {
        normal: [0, 100]
      }
  }
}

const referenceData = ref([
  {
    index: '视力',
    low: '< 4.8',
    normal: '4.8-5.2',
    high: '> 5.2',
    description: '反映眼睛的视觉清晰度'
  },
  {
    index: '球镜',
    low: '< -0.5',
    normal: '-0.5~0.5',
    high: '> 0.5',
    description: '反映近视或远视程度'
  },
  {
    index: '柱镜',
    low: '< -0.5',
    normal: '-0.5~0.5',
    high: '> 0.5',
    description: '反映散光程度'
  },
  {
    index: '轴角',
    low: '0°',
    normal: '0-180°',
    high: '> 180°',
    description: '反映散光轴向'
  }
])

const measurementAdvice = ref('建议在光线充足的环境下进行测量，保持正确的坐姿和适当的测试距离。测量前请保持眼睛充分休息。')

const aiEvaluation = ref('')
const suggestions = ref([
  '保持正确的用眼习惯，注意工作学习时的环境光线',
  '每隔45分钟用眼，建议休息10分钟',
  '保持均衡饮食，多吃含维生素A的食物',
  '定期进行视力检查，发现问题及时就医'
])

const chartData = reactive({
  labels: [],
  datasets: [
    {
      label: '左眼视力',
      data: [],
      borderColor: '#FF6384'
    },
    {
      label: '右眼视力',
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
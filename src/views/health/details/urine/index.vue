<template>
  <el-container class="app-container">
    <el-header style="height: 20px;">
      <div style="display: flex; justify-content: end; align-items: center;">
        <el-text class="text-muted">检测时间：{{ checkTime }}</el-text>
      </div>
    </el-header>

    <el-main>
      <UserInfoCard :user-info="userInfo" style="margin-bottom: 20px;" />
      
      <!-- 尿常规指标 -->
      <el-card class="mb-4">
        <template #header>
          <div class="card-header">
            <span>尿常规指标</span>
          </div>
        </template>
        <el-row :gutter="20">
          <el-col :span="6" v-for="item in urineIndicators" :key="item.name">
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

<script setup name="MedicalUrineDetail">
import { onMounted, ref, reactive } from 'vue'
import { Warning, Check } from '@element-plus/icons-vue'
import TrendChart from '@/components/TrendChart'
import UserInfoCard from '@/components/UserInfoCard'
import StatusTag from '@/components/StatusTag'

import { getArchiveById } from "@/api/health/archive";
import { getInfoByCheckupId, getListByLatest } from "@/api/health/urine";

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

// 尿常规指标
const urineIndicators = ref([
  { name: '胆红素', value: 0, key: 'bil', unit: 'mg/dL' },
  { name: '尿潜血', value: 0, key: 'glu', unit: '' },
  { name: '葡萄糖', value: 0, key: 'ket', unit: 'mg/dL' },
  { name: '白细胞', value: 0, key: 'leu', unit: '/HPF' },
  { name: '亚硝酸盐', value: 0, key: 'nit', unit: '' },
  { name: 'pH值', value: 0, key: 'ph', unit: '' },
  { name: '尿蛋白', value: 0, key: 'pro', unit: 'mg/dL' },
  { name: '比重', value: 0, key: 'sg', unit: '' },
  { name: '尿胆原', value: 0, key: 'uro', unit: 'mg/dL' },
  { name: '维生素C', value: 0, key: 'vc', unit: 'mg/dL' }
])

onMounted(() => {
  const stateMeta = history.state
  const checkupId = route.params.id
  const userId = stateMeta.userId
  const archiveId = stateMeta.archiveId
  getArchiveInfo(userId)
  getUrineInfo(checkupId)
  const query = {archiveId: archiveId}
  getUrineListByLatest(query)
})

function getArchiveInfo(userId) {
  getArchiveById(userId).then((response) => {
    userInfo.value = response.data
  })
}

function getUrineInfo(checkupId) {
  getInfoByCheckupId(checkupId).then((response) => {
    const urineInfo = response.data
    checkTime.value = urineInfo.measuredAt
    aiEvaluation.value = urineInfo.aiSuggestion
    
    // 更新尿常规指标
    urineIndicators.value.forEach(indicator => {
      indicator.value = urineInfo[indicator.key]
    })
  })
}

function getUrineListByLatest(query) {
  getListByLatest(query).then((response) => {
    const urineList = response.rows
    chartData.labels = urineList.map(item => item.measuredAt)
    // 更新所有指标的历史数据
    chartData.datasets.forEach((dataset, index) => {
      const key = urineIndicators.value[index].key
      dataset.data = urineList.map(item => item[key])
    })
  })
}

const getRange = (name) => {
  switch(name) {
    case '胆红素':
      return { normal: [0, 0.2] }
    case '尿潜血':
      return { normal: [0, 0] }
    case '葡萄糖':
      return { normal: [0, 15] }
    case '白细胞':
      return { normal: [0, 5] }
    case '亚硝酸盐':
      return { normal: [0, 0] }
    case 'pH值':
      return { normal: [4.6, 8] }
    case '尿蛋白':
      return { normal: [0, 20] }
    case '比重':
      return { normal: [1.003, 1.030] }
    case '尿胆原':
      return { normal: [0.1, 1.0] }
    case '维生素C':
      return { normal: [0, 20] }
    default:
      return { normal: [0, 100] }
  }
}

const referenceData = ref([
  {
    index: '胆红素',
    low: '< 0',
    normal: '0-0.2',
    high: '> 0.2',
    description: '反映胆红素代谢情况'
  },
  {
    index: '尿潜血',
    low: '-',
    normal: '阴性',
    high: '阳性',
    description: '反映泌尿系统出血情况'
  },
  {
    index: '葡萄糖',
    low: '< 0',
    normal: '0-15',
    high: '> 15',
    description: '反映血糖水平和肾脏对糖的重吸收功能'
  },
  {
    index: '白细胞',
    low: '< 0',
    normal: '0-5',
    high: '> 5',
    description: '反映泌尿系统炎症情况'
  },
  {
    index: '亚硝酸盐',
    low: '-',
    normal: '阴性',
    high: '阳性',
    description: '反映泌尿系统细菌感染情况'
  },
  {
    index: 'pH值',
    low: '< 4.6',
    normal: '4.6-8.0',
    high: '> 8.0',
    description: '反映尿液酸碱度'
  },
  {
    index: '尿蛋白',
    low: '< 0',
    normal: '0-20',
    high: '> 20',
    description: '反映肾脏功能状况'
  },
  {
    index: '比重',
    low: '< 1.003',
    normal: '1.003-1.030',
    high: '> 1.030',
    description: '反映肾脏浓缩功能'
  },
  {
    index: '尿胆原',
    low: '< 0.1',
    normal: '0.1-1.0',
    high: '> 1.0',
    description: '反映胆红素代谢和肝功能状况'
  },
  {
    index: '维生素C',
    low: '< 0',
    normal: '0-20',
    high: '> 20',
    description: '反映维生素C营养状况'
  }
])

const measurementAdvice = ref('建议清晨第一次尿液，中段尿，避免月经期检查，检查前避免剧烈运动。')

const aiEvaluation = ref('')
const suggestions = ref([
  '保持充足的水分摄入',
  '保持良好的个人卫生习惯',
  '避免憋尿',
  '定期进行尿常规检查'
])

const chartData = reactive({
  labels: [],
  datasets: urineIndicators.value.map(indicator => ({
    label: indicator.name,
    data: [],
    borderColor: `#${Math.floor(Math.random()*16777215).toString(16)}`
  }))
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
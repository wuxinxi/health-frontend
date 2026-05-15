<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span class="header-title">{{ $t('views.mmse.correctedScore') }}</span>
        </div>
      </template>
      <el-row :gutter="20" class="text-center">
        <el-col :span="8">
          <el-statistic :value="mmseData.rawScore" :title="$t('views.mmse.rawScore')">
             <template #title>
              <div style="display: inline-flex; align-items: center">
                {{ $t('views.mmse.rawScore') }}
              </div>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="8">
           <el-statistic :value="mmseData.correctedScore" :title="$t('views.mmse.correctedScore')">
             <template #title>
              <div style="display: inline-flex; align-items: center">
                {{ $t('views.mmse.correctedScore') }}
              </div>
            </template>
           </el-statistic>
        </el-col>
        <el-col :span="8">
          <div class="statistic-item">
            <div class="el-statistic__head">{{ $t('views.scl90.result') }}</div>
            <div class="el-statistic__content" :style="{ color: resultColor, fontSize: '20px', fontWeight: 'bold', marginTop: '4px' }">
              {{ resultText }}
            </div>
          </div>
        </el-col>
      </el-row>
    </el-card>
  
    <TrendCard :chart-data="chartData" />
    
    <AiSuggestionCard :evaluation="aiEvaluation" :suggestions="suggestions" />
  </BaseLayout>
</template>

<script setup name="MedicalTcmDetail">
import TrendCard from '@/components/HealthDetail/TrendCard.vue'
import AiSuggestionCard from '@/components/HealthDetail/AiSuggestionCard.vue'
import BaseLayout from '@/components/HealthDetail/BaseLayout.vue'
import { useHealthContext } from '@/composables/useHealthContext'
import { CHECK_TYPE } from '@/constants/check_type_constants'

import { getArchiveById } from "@/api/health/archive"
import { getInfoByCheckupId, getListByLatest } from "@/api/health/mmse"

import i18n from '@/language'
import { useRoute } from 'vue-router'
const route = useRoute()

// 用户信息数据
const userInfo = ref({
  avatar: '',
  name: '',
  gender: -1,
  birthday: null,
  selfPhone: '',
  address: ''
})

const checkTime = ref('')

// MMSE数据
const mmseData = ref({
  rawScore: 0,
  correctedScore: 0,
  resultValue: 0
})

const resultText = computed(() => {
  switch (mmseData.value.resultValue) {
    case '1':
      return i18n.global.t('views.mmse.resultNormal')
    case '2':
      return i18n.global.t('views.mmse.resultMildAbnormal')
    case '3':
      return i18n.global.t('views.mmse.resultModerateOrAbove')
    default:
      return i18n.global.t('views.bp.status.unknown')
  }
})

const resultColor = computed(() => {
  switch (mmseData.value.resultValue) {
    case '1':
      return '#67C23A' // Success/Green
    case '2':
      return '#E6A23C' // Warning/Orange
    case '3':
      return '#F56C6C' // Danger/Red
    default:
      return '#909399' // Info/Grey
  }
})

const chartData = reactive({
  labels: [],
  datasets: [{
    label: i18n.global.t('views.mmse.correctedScore'),
    data: [],
    borderColor: '#FF6384'
  }]
});

onMounted(() => {
  const stateMeta = route.query
  const checkupId = route.params.id
  const archiveId = atob(stateMeta.ARCHIVE)
  getArchiveInfo(archiveId)
  getMmseInfo(checkupId)
  const query = {archiveId: archiveId}
  getMmseListByLatest(query)
})

function getArchiveInfo(archiveId) {
  getArchiveById(archiveId).then((response) => {
    userInfo.value = response.data
  })
}

function getMmseInfo(checkupId) {
  getInfoByCheckupId(checkupId).then((response) => {
    const mmseInfo = response.data
    checkTime.value = mmseInfo.measuredAt
    aiEvaluation.value = mmseInfo.aiSuggestion
    
    mmseData.value = {
      rawScore: mmseInfo.rawScore,
      correctedScore: mmseInfo.correctedScore,
      resultValue: mmseInfo.resultValue
    }
  })
}

function getMmseListByLatest(query) {
  getListByLatest(query).then((response) => {
     chartData.labels = response.rows.map(item => item.measuredAt)
     chartData.datasets[0].data = response.rows.map(item => item.correctedScore)
  })
}

// AI 建议
const aiEvaluation = ref('')
const suggestions = ref('')

// 注册 AI 上下文
useHealthContext(computed(() => {
  if (!userInfo.value.id || !mmseData.value.rawScore) return null
  
  const data = [
    { name: i18n.global.t('views.mmse.rawScore'), value: mmseData.value.rawScore, unit: '' },
    { name: i18n.global.t('views.mmse.correctedScore'), value: mmseData.value.correctedScore, unit: '' },
    { name: i18n.global.t('views.scl90.result'), value: resultText.value, unit: '' }
  ]
  
  return {
    type: CHECK_TYPE.MMSE_SCREENING,
    typeName: i18n.global.t('route.mmse'),
    residentId: userInfo.value.id,
    residentName: userInfo.value.name,
    checkTime: checkTime.value,
    data: data
  }
}))

</script>

<style scoped lang="scss">
.box-card {
  margin-bottom: 20px;
  border: 1px solid #f1f5f9;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.03);

  :deep(.el-card__header) {
    padding: 16px 20px;
    border-bottom: 1px solid #f1f5f9;

    .header-title {
      font-size: 16px;
      font-weight: 700;
      color: #1e293b;
      display: flex;
      align-items: center;

      &::before {
        content: '';
        width: 3px;
        height: 16px;
        background: #2b7de9;
        border-radius: 2px;
        margin-right: 10px;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }
    }
  }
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

<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <IndicatorCard
      title="左眼视力指标"
      :indicators="leftEyeIndicators"
      :ranges="indicatorRanges"
      :col-span="6"/>
      
    <IndicatorCard
      title="右眼视力指标"
      :indicators="rightEyeIndicators"
      :ranges="indicatorRanges"
      :col-span="6"/>
    
    <ReferenceRangeCard
      :reference-data="referenceData"
      :measurement-advice="measurementAdvice" />
    
    <TrendCard :chart-data="chartData" />
    
    <AiSuggestionCard
      :evaluation="aiEvaluation"
      :suggestions="suggestions" />
  </BaseLayout>
</template>

<script setup name="MedicalVisionDetail">
import { onMounted, ref, reactive } from 'vue'
import BaseLayout from '@/components/HealthDetail/BaseLayout.vue'
import IndicatorCard from '@/components/HealthDetail/IndicatorCard.vue'
import ReferenceRangeCard from '@/components/HealthDetail/ReferenceRangeCard.vue'
import TrendCard from '@/components/HealthDetail/TrendCard.vue'
import AiSuggestionCard from '@/components/HealthDetail/AiSuggestionCard.vue'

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

// 指标范围配置
const indicatorRanges = {
  '视力': { normal: [4.8, 5.2] },
  '球镜': { normal: [-0.5, 0.5] },
  '柱镜': { normal: [-0.5, 0.5] },
  '轴角': { normal: [0, 180] },
  default: { normal: [0, 100] }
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

onMounted(() => {
  const stateMeta = route.query
  const checkupId = route.params.id
  const archiveId = atob(stateMeta.ARCHIVE)
  getArchiveInfo(archiveId)
  getVisionInfo(checkupId)
  const query = {archiveId: archiveId}
  getVisionListByLatest(query)
})

function getArchiveInfo(archiveId) {
  getArchiveById(archiveId).then((response) => {
    userInfo.value = response.data
  })
}

function getVisionInfo(checkupId) {
  getInfoByCheckupId(checkupId).then((response) => {
    const visionInfo = response.data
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
</script>
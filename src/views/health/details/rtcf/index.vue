<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <!-- 人体成分可视化组件 -->
    <BodyCompositionVisual :data="rtcfData" />
    
    <ReferenceRangeCard
      :reference-data="referenceData"
      :measurement-advice="measurementAdvice" />
    
    <TrendCard :chart-data="chartData" default-type="bar"/>
    
    <AiSuggestionCard
      :evaluation="aiEvaluation"
      :suggestions="suggestions" />
  </BaseLayout>
</template>

<script setup name="MedicalRtcfDetail">
import { onMounted, ref, reactive, computed } from 'vue'
import BaseLayout from '@/components/HealthDetail/BaseLayout.vue'
import BodyCompositionVisual from '@/components/HealthDetail/BodyCompositionVisual.vue'
import ReferenceRangeCard from '@/components/HealthDetail/ReferenceRangeCard.vue'
import TrendCard from '@/components/HealthDetail/TrendCard.vue'
import AiSuggestionCard from '@/components/HealthDetail/AiSuggestionCard.vue'

import { getArchiveById } from "@/api/health/archive";
import { getInfoByCheckupId, getListByLatest } from "@/api/health/rtcf";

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

// 原始数据
const rtcfData = ref({})

onMounted(() => {
  const stateMeta = route.query
  const checkupId = route.params.id
  const archiveId = atob(stateMeta.ARCHIVE)
  getArchiveInfo(archiveId)
  getRtcfInfo(checkupId)
  const query = {archiveId: archiveId}
  getRtcfListByLatest(query)
})

function getArchiveInfo(archiveId) {
  getArchiveById(archiveId).then((response) => {
    userInfo.value = response.data
  })
}

function getRtcfInfo(checkupId) {
  getInfoByCheckupId(checkupId).then((response) => {
    response.data.gender = userInfo.value.gender
    rtcfData.value = response.data
    console.log(rtcfData.value)
    checkTime.value = rtcfData.value.measuredAt
    aiEvaluation.value = rtcfData.value.aiSuggestion
  })
}

function getRtcfListByLatest(query) {
  getListByLatest(query).then((response) => {
    const rtcfList = response.rows
    chartData.labels = rtcfList.map(item => item.measuredAt)
    
    // 更新图表数据，选择几个重要指标展示
    chartData.datasets[0].data = rtcfList.map(item => item.weight)
    chartData.datasets[1].data = rtcfList.map(item => item.bodyFat)
    chartData.datasets[2].data = rtcfList.map(item => item.muscle)
    chartData.datasets[3].data = rtcfList.map(item => item.bmi)
  })
}

const referenceData = ref([
  {
    index: 'BMI',
    low: '< 18.5',
    normal: '18.5-24.9',
    high: '> 24.9',
    description: '体重指数，评估体重与身高的比例关系'
  },
  {
    index: '体脂率(男)',
    low: '< 10%',
    normal: '10%-20%',
    high: '> 20%',
    description: '体内脂肪占总体重的百分比'
  },
  {
    index: '体脂率(女)',
    low: '< 20%',
    normal: '20%-30%',
    high: '> 30%',
    description: '体内脂肪占总体重的百分比'
  },
  {
    index: '肌肉率',
    low: '< 32%',
    normal: '32%-45%',
    high: '> 45%',
    description: '肌肉占体重的百分比'
  },
  {
    index: '内脏脂肪等级',
    low: '< 1',
    normal: '1-9',
    high: '> 9',
    description: '腹腔内脏周围脂肪的含量等级'
  }
])

const measurementAdvice = ref('测量前请保持正常饮食和作息，避免剧烈运动，测量时请脱掉鞋袜，穿着轻便衣物，保持身体放松。')

const aiEvaluation = ref('')
const suggestions = ref([
  '保持均衡饮食，摄入足够的蛋白质',
  '规律运动，结合有氧和力量训练',
  '保持良好的作息习惯，确保充足睡眠',
  '控制体重，避免肥胖',
  '定期进行身体成分检测，跟踪健康状况变化'
])

const chartData = reactive({
  labels: [],
  datasets: [
    {
      label: '体重',
      data: [],
      borderColor: '#FF6384'
    },
    {
      label: '体脂率',
      data: [],
      borderColor: '#36A2EB'
    },
    {
      label: '肌肉量',
      data: [],
      borderColor: '#4BC0C0'
    },
    {
      label: 'BMI',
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
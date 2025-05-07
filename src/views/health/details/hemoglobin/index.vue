<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <IndicatorCard
      title="血红蛋白指标"
      :indicators="indicators"
      :ranges="indicatorRanges"
      :col-span="12" />
    
    <ReferenceRangeCard
      :reference-data="referenceData"
      :measurement-advice="measurementAdvice" />
    
    <TrendCard :chart-data="chartData" default-type="bar"/>
    
    <AiSuggestionCard
      :evaluation="aiEvaluation"
      :suggestions="suggestions" />
  </BaseLayout>
</template>

<script setup name="MedicalHemoglobinDetail">
import { onMounted, ref, reactive } from 'vue'
import BaseLayout from '@/components/HealthDetail/BaseLayout.vue'
import IndicatorCard from '@/components/HealthDetail/IndicatorCard.vue'
import ReferenceRangeCard from '@/components/HealthDetail/ReferenceRangeCard.vue'
import TrendCard from '@/components/HealthDetail/TrendCard.vue'
import AiSuggestionCard from '@/components/HealthDetail/AiSuggestionCard.vue'

import { getArchiveById } from "@/api/health/archive";
import { getHemoglobinByCheckupId, listHemoglobinByLatest } from "@/api/health/hemoglobin";

import { useRoute } from 'vue-router'
const route = useRoute()

// 用户信息数据
const userInfo = ref({
  avatar: 'https://placeholder.co/100',
  name: '',
  gender: -1,
  birthday: null,
  selfPhone: '',
  address: ''
})

const checkTime = ref('')

// 主要指标数据
const indicators = ref([
  { name: '血红蛋白(Hb)', value: 0, unit: 'g/L', status: '未知' },
  { name: '红细胞比容(Hct)', value: 0, unit: '%', status: '未知' }
])

// 指标范围配置 - 男性和女性的血红蛋白正常值范围不同
const indicatorRanges = {
  '血红蛋白(Hb)': {
    normal: [130, 175], // 男性范围，女性范围为[115, 150]
    gender: {
      male: [130, 175],
      female: [115, 150]
    }
  },
  '红细胞比容(Hct)': {
    normal: [40, 50], // 男性范围，女性范围为[35, 45]
    gender: {
      male: [40, 50],
      female: [35, 45]
    }
  }
}

onMounted(() => {
  const stateMeta = route.query
  const checkupId = route.params.id
  const archiveId = atob(stateMeta.ARCHIVE)
  getArchiveInfo(archiveId)
  getHemoglobinInfo(checkupId)
  const query = {archiveId: archiveId}
  getHemoglobinListByLatest(query)
})

function getArchiveInfo(archiveId) {
  getArchiveById(archiveId).then((response) => {
    userInfo.value = response.data
    // 根据性别调整血红蛋白正常范围
    if (userInfo.value.gender === 0) { // 男性
      indicatorRanges['血红蛋白(Hb)'].normal = indicatorRanges['血红蛋白(Hb)'].gender.male
      indicatorRanges['红细胞比容(Hct)'].normal = indicatorRanges['红细胞比容(Hct)'].gender.male
    } else if (userInfo.value.gender === 1) { // 女性
      indicatorRanges['血红蛋白(Hb)'].normal = indicatorRanges['血红蛋白(Hb)'].gender.female
      indicatorRanges['红细胞比容(Hct)'].normal = indicatorRanges['红细胞比容(Hct)'].gender.female
    }
  })
}

function getHemoglobinInfo(checkupId) {
  getHemoglobinByCheckupId(checkupId).then((response) => {
    const hemoglobinInfo = response.data
    checkTime.value = hemoglobinInfo.measuredAt
    aiEvaluation.value = hemoglobinInfo.aiSuggestion
    
    // 更新血红蛋白指标
    indicators.value[0].value = hemoglobinInfo.hb
    indicators.value[1].value = hemoglobinInfo.hct
  })
}

function getHemoglobinListByLatest(query) {
  listHemoglobinByLatest(query).then((response) => {
    const hemoglobinList = response.rows
    chartData.labels = hemoglobinList.map(item => item.measuredAt)
    chartData.datasets[0].data = hemoglobinList.map(item => item.hb)
    chartData.datasets[1].data = hemoglobinList.map(item => item.hct)
  })
}

// 参考范围数据
const referenceData = ref([
  {
    index: '血红蛋白(男性)',
    low: '< 130 g/L',
    normal: '130-175 g/L',
    high: '> 175 g/L',
    description: '反映红细胞携带氧气的能力，是贫血和红细胞增多症的重要指标'
  },
  {
    index: '血红蛋白(女性)',
    low: '< 115 g/L',
    normal: '115-150 g/L',
    high: '> 150 g/L',
    description: '反映红细胞携带氧气的能力，是贫血和红细胞增多症的重要指标'
  },
  {
    index: '红细胞比容(男性)',
    low: '< 40%',
    normal: '40-50%',
    high: '> 50%',
    description: '反映红细胞在全血中所占的体积比例，与血红蛋白共同评估贫血状况'
  },
  {
    index: '红细胞比容(女性)',
    low: '< 35%',
    normal: '35-45%',
    high: '> 45%',
    description: '反映红细胞在全血中所占的体积比例，与血红蛋白共同评估贫血状况'
  }
])

// 测量建议
const measurementAdvice = ref('建议空腹测量，避免测量前大量饮水。测量前24小时内避免剧烈运动。如有贫血症状或近期失血史，请告知医生。')

// AI 建议
const aiEvaluation = ref('')
const suggestions = ref([
  '保持均衡饮食，摄入富含铁质的食物，如瘦肉、动物肝脏、深绿色蔬菜等',
  '避免长期服用可能影响铁吸收的药物，如抗酸剂',
  '定期进行血常规检查，特别是有贫血家族史的人群',
  '如有疲劳、头晕、气短等症状，及时就医'
])

// 趋势图数据
const chartData = reactive({
  labels: [],
  datasets: [
    {
      label: '血红蛋白',
      data: [],
      borderColor: '#FF6384'
    },
    {
      label: '红细胞比容',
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
</style>
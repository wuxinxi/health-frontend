<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <IndicatorCard
      title="尿常规指标"
      :indicators="urineIndicators"
      :ranges="indicatorRanges"
      :col-span="6" />
    
    <ReferenceRangeCard
      :reference-data="referenceData"
      :measurement-advice="measurementAdvice" />
    
    <TrendCard :chart-data="chartData" />
    
    <AiSuggestionCard
      :evaluation="aiEvaluation"
      :suggestions="suggestions" />
  </BaseLayout>
</template>

<script setup name="MedicalUrineDetail">
import { onMounted, ref, reactive } from 'vue'
import BaseLayout from '@/components/HealthDetail/BaseLayout.vue'
import IndicatorCard from '@/components/HealthDetail/IndicatorCard.vue'
import ReferenceRangeCard from '@/components/HealthDetail/ReferenceRangeCard.vue'
import TrendCard from '@/components/HealthDetail/TrendCard.vue'
import AiSuggestionCard from '@/components/HealthDetail/AiSuggestionCard.vue'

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

// 指标范围配置
const indicatorRanges = {
  '胆红素': { normal: [0, 0.2] },
  '尿潜血': { normal: '阴性' },
  '葡萄糖': { normal: [0, 15] },
  '白细胞': { normal: [0, 5] },
  '亚硝酸盐': { normal: '阴性' },
  'pH值': { normal: [4.6, 8] },
  '尿蛋白': { normal: [0, 20] },
  '比重': { normal: [1.003, 1.030] },
  '尿胆原': { normal: [0.1, 1.0] },
  '维生素C': { normal: [0, 20] },
  default: { normal: [0, 100] }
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

onMounted(() => {
  const stateMeta = route.query
  const checkupId = route.params.id
  const archiveId = atob(stateMeta.ARCHIVE)
  getArchiveInfo(archiveId)
  getUrineInfo(checkupId)
  const query = {archiveId: archiveId}
  getUrineListByLatest(query)
})

function getArchiveInfo(archiveId) {
  getArchiveById(archiveId).then((response) => {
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
</script>
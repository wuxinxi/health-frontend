<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <IndicatorCard :title="$t('views.tcmCi.title')" :indicators="indicators" :ranges="indicatorRanges"
      :labels="indicatorLabels" :col-span="8" />
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span class="header-title">体质介绍</span>
        </div>
      </template>
      <el-table :data="tcmDescriptions" style="width: 100%">
        <el-table-column prop="type" label="体质类型" width="180"></el-table-column>
        <el-table-column prop="description" label="体质描述"></el-table-column>
      </el-table>
    </el-card>
    <el-card class="box-card">
      <template #header>
      <div class="card-header">
        <span class="header-title">{{ $t('common.historyTrends') }}</span>
      </div>
    </template>
      <el-table :data="tcmList" style="width: 100%">
        <el-table-column prop="result" :label="$t('views.tcmCi.type')"></el-table-column>
        <el-table-column prop="score" :label="$t('views.tcmCi.score')"></el-table-column>
        <el-table-column prop="measuredAt" :label="$t('common.checkupTime')" width="180"></el-table-column>
      </el-table>
    </el-card>
    <AiSuggestionCard :evaluation="aiEvaluation" :suggestions="suggestions" />
  </BaseLayout>
</template>

<script setup name="MedicalTcmDetail">
import { ref, onMounted, computed } from 'vue'
import { CHECK_TYPE } from '@/constants/check_type_constants'
import { useHealthContext } from '@/composables/useHealthContext'
import AiSuggestionCard from '@/components/HealthDetail/AiSuggestionCard.vue'
import BaseLayout from '@/components/HealthDetail/BaseLayout.vue'
import IndicatorCard from '@/components/HealthDetail/IndicatorCard.vue'

import { getArchiveById } from "@/api/health/archive"
import { getInfoByCheckupId, getListByLatest } from "@/api/health/tcm_ci"

import i18n from '@/language'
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
const tcmList = ref([])

// 主要指标数据
const indicators = ref([
  { name: i18n.global.t('views.tcmCi.type'), value: '', unit: '', status: i18n.global.t('views.bp.status.unknown') },
  { name: i18n.global.t('views.tcmCi.score'), value: '', unit: '', status: i18n.global.t('views.bp.status.unknown') }
])
 
 // 注册 AI 上下文
 useHealthContext(computed(() => {
   if (!userInfo.value.id || !indicators.value[0].value) return null
   return {
     type: CHECK_TYPE.ZYTZBS,
     typeName: i18n.global.t('views.tcmCi.title'),
     residentId: userInfo.value.id,
     residentName: userInfo.value.name,
     checkTime: checkTime.value,
     data: indicators.value.map(item => ({ name: item.name, value: item.value, unit: item.unit }))
   }
 }))

const indicatorLabels = {
  positive: "正常",
  negative: "需关注"
}

// 指标范围配置
const indicatorRanges = {
  [i18n.global.t('views.tcmCi.type')]: {
    normal: '平和质'
  },
  [i18n.global.t('views.tcmCi.score')]: {
    normal: ['0-100'] 
  }
}

onMounted(() => {
  const stateMeta = route.query
  const checkupId = route.params.id
  const archiveId = atob(stateMeta.ARCHIVE)
  getArchiveInfo(archiveId)
  getTcmInfo(checkupId)
  const query = {archiveId: archiveId}
  getTcmListByLatest(query)
})

function getArchiveInfo(archiveId) {
  getArchiveById(archiveId).then((response) => {
    userInfo.value = response.data
  })
}

function getTcmInfo(checkupId) {
  getInfoByCheckupId(checkupId).then((response) => {
    const tcmInfo = response.data
    checkTime.value = tcmInfo.measuredAt
    aiEvaluation.value = tcmInfo.aiSuggestion
    
    // 更新体质指标
    indicators.value[0].value = tcmInfo.result
    indicators.value[1].value = tcmInfo.score
  })
}

function getTcmListByLatest(query) {
  getListByLatest(query).then((response) => {
     tcmList.value = response.rows
  })
}

// AI 建议
const aiEvaluation = ref('')
const suggestions = ref('')

// 体质描述数据
const tcmDescriptions = ref([
  { type: '平和质', description: '正常体质' },
  { type: '气虚质', description: '常形体消瘦或偏胖，面色也比较苍白，身体容易疲倦乏力，常自汗出，说话声音低怯，心跳较快，且动则尤甚，食量偏少，舌头颜色淡、舌苔白，脉虚弱。' },
  { type: '阳虚质', description: '平时比较怕冷，不爱说话，口唇的颜色也较白，手脚常冰冷，而且睡眠也偏多。' },
  { type: '阴虚质', description: '常有热象表现，经常口渴，喉咙干、容易心烦、气躁、脾气差容易失眠、头昏眼花，皮肤枯燥无光泽、盗汗、形体消瘦、小便黄、手足易冒汗发热、粪便硬、常便秘等。' },
  { type: '痰湿质', description: '目前比较常见的一种体质类型，多见于肥胖人，或以前偏瘦后来发胖的人。常表现有腹部肥满松软，体形肥胖，多汗且粘，面部皮肤油脂较多，面色淡黄而暗，胸闷，痰多，容易困倦。' },
  { type: '湿热质', description: '湿热内蕴，口苦苔黄腻、 以面垢油光等湿热表现为主要特征的体质状态。' },
  { type: '血瘀质', description: '通常血行不畅，舌质紫暗、肤色晦暗等血瘀表现为主要特征的体质状态。' },
  { type: '气郁质', description: '通常气机郁滞，以忧虑脆弱、神情抑郁等气郁表现为主要特征的体质状态。' },
  { type: '特禀质', description: '通常先天失常，以过敏反应、生理缺陷等为主要特征的体质状态。' }
])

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
<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <IndicatorCard :title="$t('views.tcmCi.title')" :indicators="indicators" :ranges="indicatorRanges"
      :labels="indicatorLabels" :col-span="8" />
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span class="header-title">{{ $t('views.tcmCi.constitutionIntro') }}</span>
        </div>
      </template>
      <el-table :data="tcmDescriptions" style="width: 100%">
        <el-table-column prop="type" :label="$t('views.tcmCi.type')" width="180"></el-table-column>
        <el-table-column prop="description" :label="$t('views.tcmCi.description')"></el-table-column>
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
  positive: i18n.global.t('common.normal'),
  negative: i18n.global.t('views.ad8.attention')
}

const TCM_NORMAL_TYPE = '\u5e73\u548c\u8d28'

// 指标范围配置
const indicatorRanges = {
  [i18n.global.t('views.tcmCi.type')]: {
    normal: TCM_NORMAL_TYPE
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
  { type: i18n.global.t('views.tcmCi.constitutions.balanced.type'), description: i18n.global.t('views.tcmCi.constitutions.balanced.description') },
  { type: i18n.global.t('views.tcmCi.constitutions.qiDeficiency.type'), description: i18n.global.t('views.tcmCi.constitutions.qiDeficiency.description') },
  { type: i18n.global.t('views.tcmCi.constitutions.yangDeficiency.type'), description: i18n.global.t('views.tcmCi.constitutions.yangDeficiency.description') },
  { type: i18n.global.t('views.tcmCi.constitutions.yinDeficiency.type'), description: i18n.global.t('views.tcmCi.constitutions.yinDeficiency.description') },
  { type: i18n.global.t('views.tcmCi.constitutions.phlegmDampness.type'), description: i18n.global.t('views.tcmCi.constitutions.phlegmDampness.description') },
  { type: i18n.global.t('views.tcmCi.constitutions.dampHeat.type'), description: i18n.global.t('views.tcmCi.constitutions.dampHeat.description') },
  { type: i18n.global.t('views.tcmCi.constitutions.bloodStasis.type'), description: i18n.global.t('views.tcmCi.constitutions.bloodStasis.description') },
  { type: i18n.global.t('views.tcmCi.constitutions.qiStagnation.type'), description: i18n.global.t('views.tcmCi.constitutions.qiStagnation.description') },
  { type: i18n.global.t('views.tcmCi.constitutions.specialDiathesis.type'), description: i18n.global.t('views.tcmCi.constitutions.specialDiathesis.description') }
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

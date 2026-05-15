<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span class="header-title">{{ $t('views.scl90.title') }}</span>
        </div>
      </template>
      <el-descriptions :column="3" border>
        <el-descriptions-item :label="$t('views.scl90.totalScore')">{{ data.totalScore }}</el-descriptions-item>
        <el-descriptions-item :label="$t('views.scl90.totalAvg')">{{ data.totalAvg }}</el-descriptions-item>
        <el-descriptions-item :label="$t('views.scl90.positiveCount')">{{ data.positiveCount }}</el-descriptions-item>
        <el-descriptions-item :label="$t('views.scl90.positiveAvg')">{{ data.positiveAvg }}</el-descriptions-item>
        <el-descriptions-item :label="$t('views.scl90.negativeCount')">{{ data.negativeCount }}</el-descriptions-item>
        <el-descriptions-item :label="$t('views.scl90.result')">{{ data.result }}</el-descriptions-item>
      </el-descriptions>
    </el-card>

    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span class="header-title">{{ $t('views.scl90.factorScore') }}</span>
        </div>
      </template>
      <el-table :data="factorTable" style="width: 100%">
        <el-table-column prop="index" :label="$t('views.scl90.number')" width="60" />
        <el-table-column prop="factor" :label="$t('views.scl90.factor')" />
        <el-table-column prop="originalScore" :label="$t('views.scl90.originalScore')" />
        <el-table-column prop="referenceValue" :label="$t('views.scl90.referenceValue')" />
        <el-table-column prop="factorScore" :label="$t('views.scl90.factorScore3')" />
      </el-table>
    </el-card>

    <Scl90Chart :data="chartData" />

    <AiSuggestionCard :evaluation="aiEvaluation" :suggestions="suggestions" />
  </BaseLayout>
</template>

<script setup name="MedicalScal90Detail">
import { ref, reactive, onMounted, computed } from 'vue';
import { CHECK_TYPE } from '@/constants/check_type_constants'
import { useHealthContext } from '@/composables/useHealthContext';
import { getArchiveById } from "@/api/health/archive";
import { getInfoByCheckupId, getListByLatest } from "@/api/health/scl90";
import AiSuggestionCard from '@/components/HealthDetail/AiSuggestionCard.vue';
import BaseLayout from '@/components/HealthDetail/BaseLayout.vue';
import Scl90Chart from '@/components/HealthDetail/Scl90Chart.vue';
import i18n from '@/language';

import { useRoute } from 'vue-router';
const route = useRoute()

const referenceData = [1.85, 2.2, 2.16, 2.09, 1.82, 2.04, 1.64, 2, 1.71, 2.27]
const chartLabels = [i18n.global.t('views.scl90.somatization'), i18n.global.t('views.scl90.obsessiveCompulsive'), i18n.global.t('views.scl90.interpersonalSensitivity'), i18n.global.t('views.scl90.depression'), i18n.global.t('views.scl90.anxiety'), i18n.global.t('views.scl90.hostility'), i18n.global.t('views.scl90.phobicAnxiety'), i18n.global.t('views.scl90.paranoidIdeation'), i18n.global.t('views.scl90.psychoticism'), i18n.global.t('common.other'),]

const userInfo = ref({
  avatar: null,
  name: '',
  gender: -1,
  birthday: null,
  selfPhone: '',
  address: ''
})

const checkTime = ref('')
const aiEvaluation = ref('')
const factorTable = ref([])
const chartData = ref([])
const userData = ref([])
const data = ref({})

const suggestions = ref([])
 
 // 注册 AI 上下文
 useHealthContext(computed(() => {
   if (!userInfo.value.id || !data.value.measuredAt) return null
   return {
     type: CHECK_TYPE.SCL90,
     typeName: i18n.global.t('views.scl90.title'),
     residentId: userInfo.value.id,
     residentName: userInfo.value.name,
     checkTime: checkTime.value,
     data: [
       { name: i18n.global.t('views.scl90.totalScore'), value: data.value.totalScore, unit: '' },
       { name: i18n.global.t('views.scl90.totalAvg'), value: data.value.totalAvg, unit: '' },
       { name: i18n.global.t('views.scl90.result'), value: data.value.result, unit: '' }
     ]
   }
 }))

onMounted(() => {
  const stateMeta = route.query
  const checkupId = route.params.id
  const archiveId = atob(stateMeta.ARCHIVE)
  getArchiveInfo(archiveId)
  getScl90Info(checkupId)
//   const query = {archiveId: archiveId}
//   getScl90ListByLatest(query)
})

function getArchiveInfo(archiveId) {
  getArchiveById(archiveId).then((response) => {
    userInfo.value = response.data
  })
}

function getScl90Info(checkupId) {
    getInfoByCheckupId(checkupId).then((response) => {
      const scl90Info = response.data
      data.value = scl90Info
      checkTime.value = scl90Info.measuredAt
      aiEvaluation.value = scl90Info.aiSuggestion
      factorTable.value = [
        { index: 1, factor: chartLabels[0], originalScore: scl90Info.somatizationOriginalScore, referenceValue: referenceData[0], factorScore: scl90Info.somatizationFactorScore },
        { index: 2, factor: chartLabels[1], originalScore: scl90Info.obsessiveCompulsiveOriginalScore, referenceValue: referenceData[1], factorScore: scl90Info.obsessiveCompulsiveFactorScore },
        { index: 3, factor: chartLabels[2], originalScore: scl90Info.interpersonalSensitivityOriginalScore, referenceValue: referenceData[2], factorScore: scl90Info.interpersonalSensitivityFactorScore },
        { index: 4, factor: chartLabels[3], originalScore: scl90Info.depressionOriginalScore, referenceValue: referenceData[3], factorScore: scl90Info.depressionFactorScore },
        { index: 5, factor: chartLabels[4], originalScore: scl90Info.anxietyOriginalScore, referenceValue: referenceData[4], factorScore: scl90Info.anxietyFactorScore  },
        { index: 6, factor: chartLabels[5], originalScore: scl90Info.hostilityOriginalScore, referenceValue: referenceData[5], factorScore: scl90Info.hostilityFactorScore  },
        { index: 7, factor: chartLabels[6], originalScore: scl90Info.phobicAnxietyOriginalScore, referenceValue: referenceData[6], factorScore: scl90Info.phobicAnxietyFactorScore },
        { index: 8, factor: chartLabels[7], originalScore: scl90Info.paranoidIdeationOriginalScore, referenceValue: referenceData[7], factorScore: scl90Info.paranoidIdeationFactorScore },
        { index: 9, factor: chartLabels[8], originalScore: scl90Info.psychoticismOriginalScore, referenceValue: referenceData[8], factorScore: scl90Info.psychoticismFactorScore },
        { index: 10, factor:chartLabels[9], originalScore: scl90Info.otherOriginalScore, referenceValue: referenceData[9], factorScore: scl90Info.otherFactorScore },
      ]
      chartData.value = [
         scl90Info.somatizationFactorScore,
         scl90Info.obsessiveCompulsiveFactorScore,
         scl90Info.interpersonalSensitivityFactorScore,
         scl90Info.depressionFactorScore,
         scl90Info.anxietyFactorScore,
         scl90Info.hostilityFactorScore,
         scl90Info.phobicAnxietyFactorScore,
         scl90Info.paranoidIdeationFactorScore,
         scl90Info.psychoticismFactorScore,
         scl90Info.otherFactorScore]
      userData.value = factorTable.value.map(item => item.factorScore)
  })
}

function getScl90ListByLatest(query) {
  getListByLatest(query).then((response) => {
    const scl90List = response.rows
    
  })
}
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

.scl90-summary,
.scl90-table,
.scl90-chart {
  margin-bottom: 24px;
}
</style>

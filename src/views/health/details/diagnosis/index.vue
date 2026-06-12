<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span class="header-title">{{ $t('views.mediaDiagnosis.title') }}</span>
        </div>
      </template>
      <div class="image-gallery">
        <el-image
          :src="data.faceImgUrl"
          alt="Image 1"
          class="gallery-image"
          :preview-src-list="[data.faceImgUrl, data.tongueImgUrl]"
          :initial-index="0"
          preview-teleported
        />
        <el-image
          :src="data.tongueImgUrl"
          alt="Image 2"
          class="gallery-image"
          :preview-src-list="[data.faceImgUrl, data.tongueImgUrl]"
          :initial-index="1"
          preview-teleported
        />
      </div>
    </el-card>

    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span class="header-title">{{ $t('views.mediaDiagnosis.userSymptoms') }}</span>
        </div>
      </template>
      <ul class="user-symptoms-list">
        <li v-for="(symptom, idx) in data.symptomSurvey" :key="idx">
          <i class="el-icon-circle-check"></i> {{ symptomLabel(symptom) }}
        </li>
      </ul>
    </el-card>

    <el-card class="box-card" v-if="displayAiAnalysis">
      <template #header>
        <div class="card-header">
          <span class="header-title">{{ $t('views.mediaDiagnosis.aiAnalysis') }}</span>
        </div>
      </template>
      <MarkdownViewer :content="displayAiAnalysis" :allow-images="false" />
    </el-card>

    <AiSuggestionCard v-if="displayAiSuggestion" :evaluation="displayAiSuggestion" :suggestions="suggestions" :allow-images="false" />
  </BaseLayout>
</template>

<script setup name="MediaDiagnosisDetail">
import { onMounted, ref, computed } from 'vue';
import { CHECK_TYPE } from '@/constants/check_type_constants'
import { useHealthContext } from '@/composables/useHealthContext';
import { getArchiveById } from "@/api/health/archive";
import { getInfoByCheckupId } from "@/api/health/diagnosis";
import AiSuggestionCard from '@/components/HealthDetail/AiSuggestionCard.vue';
import BaseLayout from '@/components/HealthDetail/BaseLayout.vue';
import MarkdownViewer from '@/components/MarkdownViewer';
import { symptomLabel } from '@/language';
import i18n from '@/language';

import { useRoute } from 'vue-router';
const route = useRoute()

const userInfo = ref({})

const checkTime = ref('')
const data = ref({})
const suggestions = ref([])
const rawAiAnalysis = computed(() => firstNotBlank(
  data.value.aiAnalysis,
  data.value.value?.aiAnalysis
))
const rawAiSuggestion = computed(() => firstNotBlank(
  data.value.aiSuggestion,
  data.value.value?.aiSuggestion
))
const displayAiAnalysis = computed(() => rawAiAnalysis.value || rawAiSuggestion.value)
const displayAiSuggestion = computed(() => rawAiAnalysis.value ? rawAiSuggestion.value : '')

// 注册 AI 上下文
useHealthContext(computed(() => {
  if (!userInfo.value.id || !data.value.measuredAt) return null
  return {
    type: CHECK_TYPE.DIAGNOSIS,
    typeName: i18n.global.t('views.mediaDiagnosis.title'),
    residentId: userInfo.value.id,
    residentName: userInfo.value.name,
    checkTime: checkTime.value,
    data: [
      { name: i18n.global.t('views.mediaDiagnosis.symptomSurvey'), value: data.value.symptomSurvey?.map(s => symptomLabel(s)).join(', '), unit: '' },
      { name: i18n.global.t('views.mediaDiagnosis.aiAnalysisConclusion'), value: displayAiAnalysis.value, unit: '' }
    ]
  }
}))

onMounted(() => {
  const stateMeta = route.query
  const checkupId = route.params.id
  const archiveId = atob(stateMeta.ARCHIVE)
  getArchiveInfo(archiveId)
  getDiagnosisInfo(checkupId)
})

function getArchiveInfo(archiveId) {
  getArchiveById(archiveId).then((response) => {
    userInfo.value = response.data
  })
}

function getDiagnosisInfo(checkupId) {
  getInfoByCheckupId(checkupId).then((response) => {
    checkTime.value = response.data.measuredAt
    const prefix = import.meta.env.VITE_APP_BASE_API
    const info = response.data
    info.faceImgUrl = normalizeImageUrl(info.faceImgUrl, prefix)
    info.tongueImgUrl = normalizeImageUrl(info.tongueImgUrl, prefix)
    data.value = info
  })
}

function firstNotBlank(...values) {
  return values.find(value => typeof value === 'string' && value.trim()) || ''
}

function normalizeImageUrl(url, prefix) {
  if (!url || /^https?:\/\//i.test(url) || url.startsWith(prefix)) {
    return url
  }
  return `${prefix}${url}`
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

.user-symptoms-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 10px 18px;
}

.user-symptoms-list li {
  font-size: 14px;
  color: #409eff;
  background: #e6f7ff;
  border-radius: 8px;
  padding: 4px 12px 4px 8px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.image-gallery {
  display: flex;
  gap: 20px;
  margin-top: 24px;
}

.gallery-image {
  max-width: 100%;
  height: 100px;
  border-radius: 8px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}
</style>

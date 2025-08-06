<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <el-card class="box-card" :header="$t('views.mediaDiagnosis.title')">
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

    <el-card class="box-card" :header="$t('views.mediaDiagnosis.userSymptoms')">
      <ul class="user-symptoms-list">
        <li v-for="(symptom, idx) in data.symptomSurvey" :key="idx">
          <i class="el-icon-circle-check"></i> {{ symptomLabel(symptom) }}
        </li>
      </ul>
    </el-card>

    <el-card class="box-card" :header="$t('views.mediaDiagnosis.aiAnalysis')">
      <MarkdownViewer :content="data.aiAnalysis" />
    </el-card>

    <AiSuggestionCard :evaluation="data.aiSuggestion" :suggestions="suggestions" />
  </BaseLayout>
</template>

<script setup name="MedicalScal90Detail">
import { getArchiveById } from "@/api/health/archive";
import { getInfoByCheckupId } from "@/api/health/diagnosis";
import AiSuggestionCard from '@/components/HealthDetail/AiSuggestionCard.vue';
import BaseLayout from '@/components/HealthDetail/BaseLayout.vue';
import MarkdownViewer from '@/components/MarkdownViewer';
import { symptomLabel } from '@/language';

import { useRoute } from 'vue-router';
const route = useRoute()

const userInfo = ref({})

const checkTime = ref('')
const data = ref({})

const suggestions = ref([])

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
    info.faceImgUrl = prefix + info.faceImgUrl
    info.tongueImgUrl = prefix + info.tongueImgUrl
    data.value = info
  })
}

</script>

<style scoped>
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

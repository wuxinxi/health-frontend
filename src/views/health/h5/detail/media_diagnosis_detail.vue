<template>
  <div class="media-diagnosis-history">
    <div v-for="item in records" :key="item.id" class="history-item">
      <div class="history-time-bar">
        <i class="el-icon-time"></i>
        <span>{{ item.time }}</span>
      </div>
      <div class="media-imgs-row">
        <div class="media-img-card" v-for="(img, idx) in [item.tongueImg, item.faceImg]" :key="idx" @click="openPreview(item, idx)">
          <img :src="img" :alt="idx === 0 ? '舌诊图片' : '面诊图片'" />
          <div class="img-label">{{ idx === 0 ? '舌诊' : '面诊' }}</div>
        </div>
      </div>
      <div class="user-symptoms-card">
        <div class="user-symptoms-title">
          <i class="el-icon-edit"></i>
          用户症状
        </div>
        <ul class="user-symptoms-list">
          <li v-for="(symptom, idx) in item.userSymptoms" :key="idx">
            <i class="el-icon-circle-check"></i> {{ symptom }}
          </li>
        </ul>
      </div>
      <div class="ai-report-card">
        <div class="ai-report-header" @click="toggleReport(item.id)">
          <i class="el-icon-document"></i>
          <span>AI 分析报告</span>
          <i :class="['el-icon-arrow-down', { rotated: expandedReportId === item.id }]" />
        </div>
        <el-collapse-transition>
          <div v-show="expandedReportId === item.id" class="ai-report-content">{{ item.aiReport }}</div>
        </el-collapse-transition>
      </div>
    </div>
    <el-dialog v-model="previewVisible" width="90vw" top="5vh" :show-close="true" class="img-preview-dialog" :close-on-click-modal="true">
      <div class="preview-img-wrap">
        <img :src="previewImg" class="preview-img" />
        <div class="preview-switch">
          <el-button v-if="previewImgs.length > 1" @click="switchImg(-1)" circle size="small" :disabled="previewIdx === 0"><i class="el-icon-arrow-left" /></el-button>
          <el-button v-if="previewImgs.length > 1" @click="switchImg(1)" circle size="small" :disabled="previewIdx === previewImgs.length-1"><i class="el-icon-arrow-right" /></el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref } from 'vue';
// mock 多条历史记录，图片用真实可见的图片
const records = ref([
  {
    id: 1,
    time: '2024-06-01 09:30',
    tongueImg: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=face&w=320&q=80', // mock 舌头图片
    faceImg: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&w=320&h=320&fit=facearea', // mock 面部图片
    userSymptoms: ['口干', '乏力', '睡眠质量差'],
    aiReport: '综合舌诊与面诊图片，AI分析结果：舌体偏胖，舌苔薄白，面色偏黄，眼睑轻度浮肿，提示脾虚湿重、气虚血瘀，建议调理脾胃，加强锻炼，保持良好作息，注意饮食清淡。'
  },
  {
    id: 2,
    time: '2024-05-20 15:10',
    tongueImg: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=face&w=320&q=80',
    faceImg: 'https://images.pexels.com/photos/614810/pexels-photo-614810.jpeg?auto=compress&w=320&h=320&fit=facearea',
    userSymptoms: ['无明显不适'],
    aiReport: 'AI分析：舌体正常，面色红润，整体健康状况良好，建议保持健康生活方式。'
  },
  {
    id: 3,
    time: '2024-05-01 08:45',
    tongueImg: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=face&w=320&q=80',
    faceImg: 'https://images.pexels.com/photos/1130626/pexels-photo-1130626.jpeg?auto=compress&w=320&h=320&fit=facearea',
    userSymptoms: ['胃口差', '易疲劳', '偶有头晕'],
    aiReport: 'AI分析：舌苔厚腻，面部有轻度色素沉着，建议注意饮食，适当运动，保持心情愉快。'
  }
])

const expandedReportId = ref(null)
function toggleReport(id) {
  expandedReportId.value = expandedReportId.value === id ? null : id
}

const previewVisible = ref(false)
const previewImgs = ref([])
const previewIdx = ref(0)
const previewImg = ref('')
function openPreview(item, idx) {
  previewImgs.value = [item.tongueImg, item.faceImg]
  previewIdx.value = idx
  previewImg.value = previewImgs.value[previewIdx.value]
  previewVisible.value = true
}
function switchImg(dir) {
  const newIdx = previewIdx.value + dir
  if (newIdx >= 0 && newIdx < previewImgs.value.length) {
    previewIdx.value = newIdx
    previewImg.value = previewImgs.value[previewIdx.value]
  }
}
</script>

<style scoped>
.media-diagnosis-history {
  padding: 16px 8px 32px 8px;
  background: #f6fafd;
  min-height: 100vh;
}
.history-item {
  margin-bottom: 28px;
  border-radius: 18px;
  box-shadow: 0 4px 18px rgba(64, 158, 255, 0.10);
  background: #fff;
  padding: 0 0 18px 0;
}
.history-time-bar {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #e6f7ff;
  color: #2b7bff;
  font-size: 13px;
  border-radius: 0 0 16px 16px;
  width: 160px;
  margin: 0 auto 10px auto;
  padding: 4px 0 2px 0;
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.06);
  gap: 6px;
  font-weight: 500;
}
.media-imgs-row {
  display: flex;
  justify-content: center;
  gap: 24px;
  margin-bottom: 14px;
}
.media-img-card {
  background: #fafdff;
  border-radius: 14px;
  box-shadow: 0 2px 10px rgba(64, 158, 255, 0.10);
  padding: 10px 10px 4px 10px;
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  transition: box-shadow 0.2s;
  min-width: 120px;
  max-width: 150px;
}
.media-img-card:hover {
  box-shadow: 0 4px 18px rgba(64, 158, 255, 0.18);
}
.media-img-card img {
  width: 110px;
  height: 90px;
  object-fit: cover;
  border-radius: 10px;
  box-shadow: 0 1px 6px rgba(64, 158, 255, 0.10);
  margin-bottom: 6px;
  background: #fff;
}
.img-label {
  font-size: 13px;
  color: #409eff;
  background: #e6f7ff;
  border-radius: 8px;
  padding: 2px 10px;
  margin-bottom: 2px;
}
.user-symptoms-card {
  margin: 0 16px 10px 16px;
  border-radius: 12px;
  background: #fafdff;
  box-shadow: 0 1px 6px rgba(64, 158, 255, 0.08);
  padding: 10px 12px 8px 12px;
}
.user-symptoms-title {
  font-size: 15px;
  font-weight: bold;
  color: #2b7bff;
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 6px;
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
.ai-report-card {
  margin: 0 16px;
  border-radius: 12px;
  background: #fafdff;
  box-shadow: 0 1px 6px rgba(64, 158, 255, 0.08);
  margin-top: 12px;
}
.ai-report-header {
  font-size: 15px;
  font-weight: bold;
  color: #2b7bff;
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  user-select: none;
  padding: 12px 10px 8px 10px;
}
.ai-report-header .el-icon-arrow-down {
  font-size: 16px;
  transition: transform 0.2s;
}
.ai-report-header .rotated {
  transform: rotate(180deg);
}
.ai-report-content {
  font-size: 14px;
  color: #333;
  line-height: 1.7;
  background: #f3f8ff;
  border-radius: 8px;
  padding: 12px 14px 14px 14px;
  margin: 0 10px 10px 10px;
}
.img-preview-dialog .el-dialog__body {
  padding: 0;
  background: #222;
  display: flex;
  justify-content: center;
  align-items: center;
}
.preview-img-wrap {
  width: 100vw;
  height: 60vw;
  max-width: 90vw;
  max-height: 60vw;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
}
.preview-img {
  max-width: 90vw;
  max-height: 60vw;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 2px 16px rgba(64, 158, 255, 0.18);
}
.preview-switch {
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-between;
  width: 100%;
  pointer-events: none;
}
.preview-switch .el-button {
  pointer-events: auto;
  background: #fff;
  color: #2b7bff;
  border: none;
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.12);
}
@media (max-width: 480px) {
  .media-imgs-row {
    gap: 10px;
  }
  .media-img-card {
    min-width: 100px;
    max-width: 120px;
    padding: 8px 4px 2px 4px;
  }
  .media-img-card img {
    width: 90px;
    height: 70px;
  }
  .img-label {
    font-size: 12px;
    padding: 2px 8px;
  }
  .user-symptoms-card {
    margin: 0 2px 10px 2px;
    padding: 8px 6px 6px 6px;
  }
  .ai-report-card {
    margin: 0 2px;
  }
  .preview-img-wrap {
    height: 60vw;
    max-height: 60vw;
  }
  .preview-img {
    max-width: 90vw;
    max-height: 60vw;
  }
}
</style>

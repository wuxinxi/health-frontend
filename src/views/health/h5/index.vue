<template>
  <div class="mobile-checkups-container">
    <div class="header">
      <div class="language-switch">
        <button v-for="item of languageOptions" :key="item.value" :disabled="currentLang === item.value"
          :class="{ active: currentLang === item.value }" @click="handleSetLanguage(item.value)">
          {{ item.label }}
        </button>
      </div>
      <div class="user-info">
        <UserAvatar :src="userInfo.avatar" class="avatar" :name="userInfo.name" />
        <div class="info-details">
          <div class="user-name">{{ userInfo.name }}</div>
          <div class="user-details">{{ getGenderLabel(userInfo.gender) }} | {{ userInfo.age }} {{ $t('user.ageSuffix')
          }} | {{ userInfo.idCard }}</div>
        </div>
      </div>
    </div>
    <div class="grid-container">
      <div class="grid-item" v-for="item in healthItems" :key="item.name" @click="handleClick(item)">
        <img :src="item.icon" :alt="item.name" class="item-icon" />
        <div class="item-name">{{ item.name }}</div>
      </div>
    </div>
    <div class="recent-records">
      <div class="records-title">-{{ $t('views.recentList') }}-</div>
      <div class="record-item" v-for="record in recentRecords" :key="record.date">
        <div class="record-date">{{ record.date }}</div>
        <div class="record-content">
          <span>{{ record.type }}</span>
          <template v-if="record.result">
            <template v-for="(item, index) in parseResult(record.result)" :key="index">
              <div class="result-item">
                <span v-if="item.key" class="result-label">{{ $t(item.key) }}</span>
                <span class="result-value">{{ item.value }}{{ item.unit }}</span>
              </div>
            </template>
          </template>
        </div>
      </div>
      <!-- More records can be added here -->
    </div>

    <!-- Share Float View -->
    <div class="share-float-view" @click="handleShare">
      <el-icon :size="24" color="#fff"><Share /></el-icon>
    </div>

    <!-- Share Dialog for Fallback -->
    <el-dialog v-model="shareDialogVisible" :title="$t('common.share')" width="90%" append-to-body center>
      <div class="share-dialog-content">
        <p class="share-tip">{{ $t('common.copyLinkTip') }}</p>
        <div class="share-link-box">{{ shareUrl }}</div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { Share } from '@element-plus/icons-vue'
import { getRecentCheckupList } from '@/api/health/h5';
import UserAvatar from '@/components/UserAvatar';
import { CHECK_TYPE } from '@/constants/check_type_constants';
import i18n, { checkTypeLabel, getCurrentLang, languageOptions, symptomLabel } from '@/language';
import useH5Store from '@/store/modules/h5';
import { calculateAge, getGenderLabel } from '@/utils';
import { useClipboard } from '@vueuse/core'
import { ElMessage } from 'element-plus'
const { proxy } = getCurrentInstance();

import ai_report_icon from '@/assets/h5/ai_report_icon.png';
import bf_icon from '@/assets/h5/bf_icon.png';
import spo2_icon from '@/assets/h5/bo_icon.png';
import bp_icon from '@/assets/h5/bp_icon.png';
import bs_icon from '@/assets/h5/bs_icon.png';
import cho_icon from '@/assets/h5/cho_icon.png';
import diagnosis_icon from '@/assets/h5/icon_camera.png';
import ecg_icon from '@/assets/h5/ecg_icon.png';
import hemoglobin_icon from '@/assets/h5/hemoglobin_icon.png';
import rtcf_icon from '@/assets/h5/rtcf_icon.png';
import scl90_icon from '@/assets/h5/scl90_icon.png';
import tcm_icon from '@/assets/h5/tcm_icon.png';
import temperature_icon from '@/assets/h5/temperature_icon.png';
import ua_icon from '@/assets/h5/ua_icon.png';
import urine_icon from '@/assets/h5/urine_icon.png';
import vision_icon from '@/assets/h5/vision_icon.png';
import whr_icon from '@/assets/h5/whr_icon.png';
import screening_icon from '@/assets/h5/icon_elderly_screening.png';
import lung_icon from '@/assets/h5/lung_icon.png';
import multimodal_icon from '@/assets/h5/icon_multimodal.jpg';
import alcohol_icon from '@/assets/h5/alcohol_icon.svg';
import pre_shift_icon from '@/assets/h5/pre_shift_icon.svg';

const currentLang = ref(getCurrentLang())
const h5Store = useH5Store()

const healthItems = ref([
  { name: i18n.global.t('route.bp'), icon: bp_icon, routePath: '/h5/me/bp' },
  { name: i18n.global.t('route.bs'), icon: bs_icon, routePath: '/h5/me/bs' },
  { name: i18n.global.t('route.spo'), icon: spo2_icon, routePath: '/h5/me/bo' },
  { name: i18n.global.t('route.temperature'), icon: temperature_icon, routePath: '/h5/me/temperature' },
  { name: i18n.global.t('route.bf'), icon: bf_icon, routePath: '/h5/me/bf' },
  { name: i18n.global.t('route.ua'), icon: ua_icon, routePath: '/h5/me/ua' },
  { name: i18n.global.t('route.rtcf'), icon: rtcf_icon, routePath: '/h5/me/rtcf' },
  { name: i18n.global.t('route.ecg'), icon: ecg_icon, routePath: '/h5/me/ecg' },
  { name: i18n.global.t('route.hemoglobin'), icon: hemoglobin_icon, routePath: '/h5/me/hemoglobin' },
  { name: i18n.global.t('route.urine'), icon: urine_icon, routePath: '/h5/me/urine' },
  { name: i18n.global.t('route.whr'), icon: whr_icon, routePath: '/h5/me/whr' },
  { name: i18n.global.t('route.vision'), icon: vision_icon, routePath: '/h5/me/vision' },
  { name: i18n.global.t('views.bf.indicators.cholesterol'), icon: cho_icon, routePath: '/h5/me/cho' },
  { name: i18n.global.t('route.scl90'), icon: scl90_icon, routePath: '/h5/me/scl90' },
  { name: i18n.global.t('route.zytzbs'), icon: tcm_icon, routePath: '/h5/me/tcm' },
  { name: i18n.global.t('route.diagnosis'), icon: diagnosis_icon, routePath: '/h5/me/diagnosis' },
  { name: i18n.global.t('route.ad8'), icon: screening_icon, routePath: '/h5/me/ad8_screening' },
  { name: i18n.global.t('route.mmse'), icon: screening_icon, routePath: '/h5/me/mmse_screening' },
  { name: i18n.global.t('route.lung'), icon: lung_icon, routePath: '/h5/me/lung' },
  { name: i18n.global.t('route.preShift'), icon: pre_shift_icon, routePath: '/h5/me/preShift' },
  { name: i18n.global.t('route.alcohol'), icon: alcohol_icon, routePath: '/h5/me/alcohol' },
  { name: i18n.global.t('route.stressFatigue'), icon: multimodal_icon, routePath: '/h5/me/stress-fatigue' },
  { name: 'AI 报告', icon: ai_report_icon, routePath: '/h5/me/report' },
]);

const recentRecords = ref([]);

const userInfo = ref({
  name: '',
  gender: '',
  age: 0,
  idCard: '',
  avatar: ''
});

function handleSetLanguage(lang) {
  localStorage.setItem('lang', lang)
  location.reload()
}

function handleClick(item) {
  proxy.$router.push({
    path: item.routePath,
    query: { ...proxy.$route.query }
  })
}

const { copy: copyToClipboard, isSupported: isClipboardSupported } = useClipboard()

const shareDialogVisible = ref(false)
const shareUrl = ref('')
const publicWebOrigin = (import.meta.env.VITE_APP_PUBLIC_WEB_ORIGIN || window.location.origin).replace(/\/$/, '')

function handleShare() {
  const href = `${publicWebOrigin}/h5/auth/${h5Store.archiveId}`
  shareUrl.value = href

  if (navigator.share) {
    navigator.share({
      title: document.title,
      url: href
    }).catch(() => {
      shareDialogVisible.value = true
    });
  } else {
    // Fallback: Copy link
    if (isClipboardSupported.value) {
      copyToClipboard(href).then(() => {
        ElMessage.success(i18n.global.t('common.copySuccess'))
      }).catch(() => {
        shareDialogVisible.value = true
      })
    } else {
      shareDialogVisible.value = true
    }
  }
}

onMounted(() => {
  currentLang.value = getCurrentLang()
  userInfo.value.name = h5Store.userInfo.name
  userInfo.value.idCard = h5Store.userInfo.idCard
  userInfo.value.gender = h5Store.userInfo.gender
  userInfo.value.age = calculateAge(h5Store.userInfo.birthday)

  getRecentCheckupList(h5Store.archiveId).then(res => {
    const data = res.data
    recentRecords.value = data.map(item => {
      if (item.checkType === CHECK_TYPE.DIAGNOSIS) {
        return {
          date: item.checkupDate,
          type: checkTypeLabel(item.checkType),
          result: parseDiagnosisResult(item)
        }
      }

      return {
        date: item.checkupDate,
        type: checkTypeLabel(item.checkType),
        result: item.content
      }
    })
  })
})

// Add methods for item click and data loading if needed

function parseResult(result) {
  try {
    if (!result) return [];
    const parsed = JSON.parse(result);
    if (Array.isArray(parsed)) return parsed;
    return [{ key: '', value: String(result).trim(), unit: '' }];
  } catch (error) {
    // rPPG 新记录的 content 是可直接阅读的综合结论，不再强制包装成指标 JSON。
    return [{ key: '', value: String(result).trim(), unit: '' }];
  }
}

function parseDiagnosisResult(item) {

  try {
    const res = JSON.parse(item.content)
    const arr = []
    res.map((item) => {
      const value = item.value
      const values = value.slice(1, -1).split(', ')
      values.map((val) => arr.push(symptomLabel(val)))
    })
    const transformedArray = arr.map(item => {
      return { key: item, value: '' };
    });
    return JSON.stringify(transformedArray)
  } catch (error) {
    console.error('Failed to parse diagnosis result:', error);
    return '';
  }
}

</script>

<style scoped>
.mobile-checkups-container {
  padding: 10px;
  background-color: #f0f2f5;
  min-height: 100vh;
  width: 100vw;
  box-sizing: border-box;
  overflow-x: hidden;
}

.header {
  background: linear-gradient(135deg, #4a90e2, #1e50a2);
  color: white;
  padding: 15px;
  margin-bottom: 15px;
  border-radius: 10px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  position: relative;
}

.language-switch {
  position: absolute;
  top: 10px;
  right: 10px;
  display: flex;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 20px;
  overflow: hidden;
}

.language-switch button {
  background: none;
  border: none;
  color: white;
  padding: 5px 10px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.language-switch button.active {
  background: white;
  color: #4a90e2;
}

.user-info {
  display: flex;
  align-items: center;
  padding-top: 10px;
}

.avatar {
  margin-right: 15px;
  width: 55px;
  height: 55px;
  border-radius: 50%;
  border: 2px solid white;
}

.info-details {
  flex: 1;
  text-align: left;
}

.user-name {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 5px;
}

.user-details {
  font-size: 12px;
  opacity: 0.9;
}

.grid-container {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1px;
  /* Simulate grid lines */
  /* background-color: #ccc; */
  /* Simulate grid lines */
  border: 1px solid #ccc;
  margin-bottom: 20px;
}

.grid-item {
  background-color: white;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 15px 0;
  text-align: center;
}

.item-icon {
  width: 40px;
  height: 40px;
  object-fit: contain;
  margin-bottom: 5px;
}

.item-name {
  font-size: 14px;
  color: #333;
}

.recent-records {
  background-color: white;
  padding: 15px;
  border-radius: 5px;
}

.records-title {
  text-align: center;
  font-size: 16px;
  color: #666;
  margin-bottom: 15px;
}

.record-item {
  background-color: white;
  padding: 15px;
  margin-bottom: 12px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
}

.record-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}

.record-item:last-child {
  border-bottom: none;
  margin-bottom: 0;
  padding-bottom: 0;
}

.record-date {
  font-size: 13px;
  color: #4a90e2;
  font-weight: 500;
  margin-bottom: 6px;
  display: flex;
  align-items: center;
}

.record-date::before {
  content: '';
  display: inline-block;
  width: 4px;
  height: 4px;
  background-color: #4a90e2;
  border-radius: 50%;
  margin-right: 6px;
}

.record-content {
  font-size: 14px;
  color: #666;
  margin-top: 8px;
}

.result-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  margin: 8px 0;
  background-color: #f8f9fa;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
}

.result-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.result-label {
  color: #666;
  font-size: 13px;
  font-weight: 500;
  text-transform: capitalize;
}

.result-value {
  color: #333;
  font-weight: 500;
  font-size: 14px;
}

.share-float-view {
  position: fixed;
  bottom: 120px;
  right: 20px;
  width: 48px;
  height: 48px;
  background-color: #4a90e2;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(74, 144, 226, 0.4);
  z-index: 1000;
  cursor: pointer;
  transition: transform 0.3s ease;
}

.share-float-view:active {
  transform: scale(0.9);
}

.share-dialog-content {
  text-align: center;
  padding: 10px 0;
}

.share-tip {
  color: #666;
  font-size: 14px;
  margin-bottom: 10px;
}

.share-link-box {
  background: #f5f7fa;
  padding: 10px;
  border-radius: 4px;
  word-break: break-all;
  font-size: 13px;
  color: #333;
  border: 1px dashed #dcdfe6;
  user-select: text;
  -webkit-user-select: text;
}
</style>

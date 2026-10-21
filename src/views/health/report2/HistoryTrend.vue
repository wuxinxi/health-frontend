<template>
  <div class="history-detail-container" v-loading="loading">
  
  <!-- 添加导航指示器 -->
  <div class="history-indicator" v-if="hasHistorys" @mouseenter="expandIndicator" @mouseleave="collapseIndicator">
    <div class="indicator-header">
      <span class="indicator-icon">{{ isExpanded ? '◀' : '▶' }}</span>
      <span class="indicator-title" >{{ $t('common.navigation') }}</span>
    </div>
    <div class="indicator-items" v-show="isExpanded">
      <span 
        v-for="indicator in historyIndicators" 
        :key="indicator.id"
        :class="['indicator-item', { active: activeHistory === indicator.id }]"
        @click="scrollToHistory(indicator.id)"
      >
        {{ indicator.name }}
      </span>
    </div>
  </div>

    <UserInfoCard :user-info="userInfo" style="margin-bottom: 20px;" />

    <el-card id="alcohol-history" class="history-card" shadow="hover"
      v-if="data.alcoholCheckupList && data.alcoholCheckupList.length > 0">
      <template #header><div class="card-header"><span>{{ $t('route.alcohol') }}</span></div></template>
      <AlcoholHistory :data="data.alcoholCheckupList" />
    </el-card>

    <el-card id="bf-history" class="history-card" shadow="hover"
      v-if="data.bfCheckupList && data.bfCheckupList.length > 0">
      <template #header>
        <div class="card-header">
          <span>{{ $t('route.bf') }}</span>
        </div>
      </template>
      <BfHistory :data="data.bfCheckupList" />
    </el-card>

    <el-card id="bo-history" class="history-card" shadow="hover"
      v-if="data.boCheckupList && data.boCheckupList.length > 0">
      <template #header>
        <div class="card-header">
          <span>{{ $t('route.spo') }}</span>
        </div>
      </template>
      <Spo2History :data="data.boCheckupList" />
    </el-card>

    <el-card id="bp-history" class="history-card" shadow="hover"
      v-if="data.bpCheckupList && data.bpCheckupList.length > 0">
      <template #header>
        <div class="card-header">
          <span>{{ $t('route.bp') }}</span>
        </div>
      </template>
      <BpHistory :data="data.bpCheckupList" />
    </el-card>

    <el-card id="temperature-history" class="history-card" shadow="hover"
      v-if="data.temperatureList && data.temperatureList.length > 0">
      <template #header>
        <div class="card-header">
          <span>{{ $t('route.temperature') }}</span>
        </div>
      </template>
      <TemperatureHistory :data="data.temperatureList" />
    </el-card>

    <el-card id="urine-history" class="history-card" shadow="hover" v-if="data.urineList && data.urineList.length > 0">
      <template #header>
        <div class="card-header">
          <span>{{ $t('route.urine') }}</span>
        </div>
      </template>
      <UrineHistory :data="data.urineList" />
    </el-card>

    <el-card id="vision-history" class="history-card" shadow="hover" v-if="data.visionList && data.visionList.length > 0">
      <template #header>
        <div class="card-header">
          <span>{{ $t('route.vision') }}</span>
        </div>
      </template>
      <VisionHistory :data="data.visionList" />
    </el-card>

    <el-card id="whr-history" class="history-card" shadow="hover"
      v-if="data.waistHipRateList && data.waistHipRateList.length > 0">
      <template #header>
        <div class="card-header">
          <span>{{ $t('route.whr') }}</span>
        </div>
      </template>
      <WhrHistory :data="data.waistHipRateList" />
    </el-card>

    <el-card id="rtcf-history" class="history-card" shadow="hover"
      v-if="data.rtcfCheckupList && data.rtcfCheckupList.length > 0">
      <template #header>
        <div class="card-header">
          <span>{{ $t('route.rtcf') }}</span>
        </div>
      </template>
      <RtcfHistory :data="data.rtcfCheckupList" />
    </el-card>

    <el-card id="hemoglobin-history" class="history-card" shadow="hover"
      v-if="data.hemoglobinCheckupList && data.hemoglobinCheckupList.length > 0">
      <template #header>
        <div class="card-header">
          <span>{{ $t('route.hemoglobin') }}</span>
        </div>
      </template>
      <HemoglobinHistory :data="data.hemoglobinCheckupList" />
    </el-card>

    <el-card id="bs-history" class="history-card" shadow="hover"
      v-if="data.bsCheckupList && data.bsCheckupList.length > 0">
      <template #header>
        <div class="card-header">
          <span>{{ $t('route.bs') }}</span>
        </div>
      </template>
      <BsHistory :data="data.bsCheckupList" />
    </el-card>

    <el-card id="ua-history" class="history-card" shadow="hover"
      v-if="data.uaCheckupList && data.uaCheckupList.length > 0">
      <template #header>
        <div class="card-header">
          <span>{{ $t('route.ua') }}</span>
        </div>
      </template>
      <UaHistory :data="data.uaCheckupList" />
    </el-card>

    <el-card id="cho-history" class="history-card" shadow="hover"
      v-if="data.cholesterolCheckupList && data.cholesterolCheckupList.length > 0">
      <template #header>
        <div class="card-header">
          <span>{{ $t('route.cho') }}</span>
        </div>
      </template>
      <ChoHistory :data="data.cholesterolCheckupList" />
    </el-card>

    <el-card id="ecg-history" class="history-card" shadow="hover"
      v-if="data.ecgCheckupList && data.ecgCheckupList.length > 0">
      <template #header>
        <div class="card-header">
          <span>{{ $t('route.ecg') }}</span>
        </div>
      </template>
      <ECGHistory :data="data.ecgCheckupList" />
    </el-card>

    <el-card id="scl90-history" class="history-card" shadow="hover"
      v-if="data.scl90CheckupList && data.scl90CheckupList.length > 0">
      <template #header>
        <div class="card-header">
          <span>{{ $t('route.scl90') }}</span>
        </div>
      </template>
      <Scl90History :data="data.scl90CheckupList" />
    </el-card>

    <el-card id="stress-fatigue-history" class="history-card" shadow="hover"
      v-if="data.stressFatigueRecordList && data.stressFatigueRecordList.length > 0">
      <template #header>
        <div class="card-header">
          <span>{{ $t('route.stressFatigue') }}</span>
        </div>
      </template>
      <StressFatigueHistory :data="data.stressFatigueRecordList" />
    </el-card>

    <el-card id="tcm-history" class="history-card" shadow="hover"
      v-if="data.tcmCiCheckupList && data.tcmCiCheckupList.length > 0">
      <template #header>
        <div class="card-header">
          <span>{{ $t('route.zytzbs') }}</span>
        </div>
      </template>
      <TcmHistory :data="data.tcmCiCheckupList" />
    </el-card>

    <el-card id="diagnosis-history" class="history-card" shadow="hover"
      v-if="data.mediaDiagnosisCheckupList && data.mediaDiagnosisCheckupList.length > 0">
      <template #header>
        <div class="card-header">
          <span>{{ $t('route.diagnosis') }}</span>
        </div>
      </template>
      <MediaDiagnosisHistory :data="data.mediaDiagnosisCheckupList" />
    </el-card>

    <el-card id="ad8-history" class="history-card" shadow="hover"
      v-if="data.ad8CheckupList && data.ad8CheckupList.length > 0">
      <template #header>
        <div class="card-header">
          <span>{{ $t('route.ad8') }}</span>
        </div>
      </template>
      <Ad8History :data="data.ad8CheckupList" />
    </el-card>

    <el-card id="mmse-history" class="history-card" shadow="hover"
      v-if="data.mmseCheckupList && data.mmseCheckupList.length > 0">
      <template #header>
        <div class="card-header">
          <span>{{ $t('route.mmse') }}</span>
        </div>
      </template>
      <MmseHistory :data="data.mmseCheckupList" />
    </el-card>

     <el-card id="lung-history" class="history-card" shadow="hover"
      v-if="data.lungCheckupList && data.lungCheckupList.length > 0">
      <template #header>
        <div class="card-header">
          <span>{{ $t('route.lung') }}</span>
        </div>
      </template>
      <LungHistory :data="data.lungCheckupList" />
    </el-card>
  </div>
</template>

<script setup name="HealthHistory">
import { getArchiveById } from "@/api/health/archive";
import { getHistoryInfo } from '@/api/health/history';
import { listStressFatigueRecord } from '@/api/health/stressFatigue';
import UserInfoCard from '@/components/UserInfoCard';
import i18n from '@/language';
import useTagsViewStore from '@/store/modules/tagsView';
import BfHistory from '@/views/health/history/components/BfHistory.vue';
import BpHistory from '@/views/health/history/components/BpHistory.vue';
import BsHistory from '@/views/health/history/components/BsHistory.vue';
import ChoHistory from '@/views/health/history/components/ChoHistory.vue';
import ECGHistory from '@/views/health/history/components/ECGHistory.vue';
import HemoglobinHistory from '@/views/health/history/components/HemoglobinHistory.vue';
import MediaDiagnosisHistory from '@/views/health/history/components/MediaDiagnosisHistory.vue';
import RtcfHistory from '@/views/health/history/components/RtcfHistory.vue';
import Scl90History from '@/views/health/history/components/Scl90History.vue';
import StressFatigueHistory from '@/views/health/history/components/StressFatigueHistory.vue';
import Spo2History from '@/views/health/history/components/Spo2History.vue';
import TcmHistory from '@/views/health/history/components/TcmHistory.vue';
import TemperatureHistory from '@/views/health/history/components/TemperatureHistory.vue';
import UaHistory from '@/views/health/history/components/UaHistory.vue';
import UrineHistory from '@/views/health/history/components/UrineHistory.vue';
import VisionHistory from '@/views/health/history/components/VisionHistory.vue';
import WhrHistory from '@/views/health/history/components/WhrHistory.vue';
import Ad8History from '@/views/health/history/components/Ad8History.vue';
import MmseHistory from '@/views/health/history/components/MmseHistory.vue';
import LungHistory from '@/views/health/history/components/LungHistory.vue';
import AlcoholHistory from '@/views/health/history/components/AlcoholHistory.vue';

import { useRoute } from 'vue-router';
const tagsViewStore = useTagsViewStore()
const { proxy } = getCurrentInstance();
const route = useRoute()

const data = ref({})
const loading = ref(true);
const activeHistory = ref('');
const historyIndicators = ref([]);
const hasHistorys = ref(false);
// 添加标志，用于区分滚动来源
const isScrollingFromClick = ref(false);
// 添加展开状态控制
const isExpanded = ref(false);

const userInfo = ref({
  avatar: '',
  name: '',
  gender: -1,
  birthday: null,
  selfPhone: '',
  address: ''
})

onMounted(async () => {
  const archiveId = route.params.id
  const query = {
    archiveId: archiveId
  }
  getArchiveInfo(archiveId)

  const [historyResult, stressFatigueResult] = await Promise.allSettled([
    getHistoryInfo(query),
    listStressFatigueRecord({ archiveId, pageNum: 1, pageSize: 100 })
  ])
  data.value = historyResult.status === 'fulfilled' ? { ...(historyResult.value.data || {}) } : {}
  data.value.stressFatigueRecordList = stressFatigueResult.status === 'fulfilled'
    ? (stressFatigueResult.value.rows || [])
    : []
  loading.value = false
  generateHistoryIndicators()
  nextTick(() => {
    setupScrollListener()
  })
})

// 生成报告指示器数据
function generateHistoryIndicators() {
  const indicators = [];

  if (data.value.alcoholCheckupList && data.value.alcoholCheckupList.length > 0) {
    indicators.push({ id: 'alcohol-history', name: i18n.global.t('route.alcohol') });
  }

  if (data.value.bfCheckupList && data.value.bfCheckupList.length > 0) {
    indicators.push({ id: 'bf-history', name: i18n.global.t('route.bf') });
  }

  if (data.value.boCheckupList && data.value.boCheckupList.length > 0) {
    indicators.push({ id: 'bo-history', name: i18n.global.t('route.spo') });
  }

  if (data.value.bpCheckupList && data.value.bpCheckupList.length > 0) {
    indicators.push({ id: 'bp-history', name: i18n.global.t('route.bp') });
  }

  if (data.value.temperatureList && data.value.temperatureList.length > 0) {
    indicators.push({ id: 'temperature-history', name: i18n.global.t('route.temperature') });
  }

  if (data.value.urineList && data.value.urineList.length > 0) {
    indicators.push({ id: 'urine-history', name: i18n.global.t('route.urine') });
  }

  if (data.value.visionList && data.value.visionList.length > 0) {
    indicators.push({ id: 'vision-history', name: i18n.global.t('route.vision') });
  }

  if (data.value.waistHipRateList && data.value.waistHipRateList.length > 0) {
    indicators.push({ id: 'whr-history', name: i18n.global.t('route.whr') });
  }

  if (data.value.rtcfCheckupList && data.value.rtcfCheckupList.length > 0) {
    indicators.push({ id: 'rtcf-history', name: i18n.global.t('route.rtcf') });
  }

  if (data.value.hemoglobinCheckupList && data.value.hemoglobinCheckupList.length > 0) {
    indicators.push({ id: 'hemoglobin-history', name: i18n.global.t('route.hemoglobin') });
  }

  if (data.value.bsCheckupList && data.value.bsCheckupList.length > 0) {
    indicators.push({ id: 'bs-history', name: i18n.global.t('route.bs') });
  }

  if (data.value.uaCheckupList && data.value.uaCheckupList.length > 0) {
    indicators.push({ id: 'ua-history', name: i18n.global.t('route.ua') });
  }

  if (data.value.cholesterolCheckupList && data.value.cholesterolCheckupList.length > 0) {
    indicators.push({ id: 'cho-history', name: i18n.global.t('route.cho') });
  }

  if (data.value.ecgCheckupList && data.value.ecgCheckupList.length > 0) {
    indicators.push({ id: 'ecg-history', name: i18n.global.t('route.ecg') });
  }

  if (data.value.scl90CheckupList && data.value.scl90CheckupList.length > 0) {
    indicators.push({ id: 'scl90-history', name: i18n.global.t('route.scl90') });
  }

  if (data.value.stressFatigueRecordList && data.value.stressFatigueRecordList.length > 0) {
    indicators.push({ id: 'stress-fatigue-history', name: i18n.global.t('route.stressFatigue') });
  }

  if (data.value.tcmCiCheckupList && data.value.tcmCiCheckupList.length > 0) {
    indicators.push({ id: 'tcm-history', name: i18n.global.t('route.zytzbs') });
  }

  if (data.value.mediaDiagnosisCheckupList && data.value.mediaDiagnosisCheckupList.length > 0) {
    indicators.push({ id: 'diagnosis-history', name: i18n.global.t('route.diagnosis') });
  }

  if (data.value.ad8CheckupList && data.value.ad8CheckupList.length > 0) {
    indicators.push({ id: 'ad8-history', name: i18n.global.t('route.ad8') });
  }

  if (data.value.mmseCheckupList && data.value.mmseCheckupList.length > 0) {
    indicators.push({ id: 'mmse-history', name: i18n.global.t('route.mmse') });
  }

  if (data.value.lungCheckupList && data.value.lungCheckupList.length > 0) {
    indicators.push({ id: 'lung-history', name: i18n.global.t('route.lung') });
  }

  historyIndicators.value = indicators;
  hasHistorys.value = indicators.length > 0;

}

function getArchiveInfo(archieId) {
  getArchiveById(archieId).then((response) => {
    userInfo.value = response.data
    setTagTitle(userInfo.value.name)
  })
}

function setTagTitle(title){
  tagsViewStore.updateVisitedView({
    path: proxy.$route.path,
    title: title
  });
}

// 添加滚动到指定历史记录的方法
function scrollToHistory(historyId) {
  isScrollingFromClick.value = true;
  const element = document.getElementById(historyId);
  if (element) {
    element.scrollIntoView({ 
      behavior: 'smooth',
      block: 'start'
    });
    // 设置当前激活的历史记录
    activeHistory.value = historyId;
  }
  // 重置标志
  setTimeout(() => {
    isScrollingFromClick.value = false;
  }, 1000);
}

// 添加滚动监听器
function setupScrollListener() {
  const observerOptions = {
    root: null,
    rootMargin: '-20% 0px -70% 0px',
    threshold: 0
  };

  const observer = new IntersectionObserver((entries) => {
    if (isScrollingFromClick.value) return;
    
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        activeHistory.value = entry.target.id;
      }
    });
  }, observerOptions);

  // 观察所有历史记录卡片
  historyIndicators.value.forEach(indicator => {
    const element = document.getElementById(indicator.id);
    if (element) {
      observer.observe(element);
    }
  });
}

// 展开指示器
function expandIndicator() {
  isExpanded.value = true;
}

// 折叠指示器
function collapseIndicator() {
  isExpanded.value = false;
}
</script>

<style scoped lang="scss">

.guide-container {
    position: fixed;
    top: 25%;
    right: 5%;
}
.history-detail-container {
  padding: 0px 20px 20px 20px;
  min-height: 100vh;
  position: relative;
  overflow-x: hidden;
}

.history-card {
  margin-bottom: 20px;
  border:1px solid #f1f5f9;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.03);
  :deep(.el-card__header) {
    border: none;
  }
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 20px;
  color: #1890ff;
  letter-spacing: 1px;
  gap: 16px;
  width: 100%;
}

.card-header::before, .card-header::after {
  content: '';
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, transparent, #1890ff);
}

.card-header::after {
  background: linear-gradient(90deg, #1890ff, transparent);
}



/* 报告指示器样式 */
.history-indicator {
  position: fixed;
  top: 15%;
  right: 1%;
  display: flex;
  flex-direction: column;
  background-color: #f5f7fa;
  padding: 15px 10px;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  z-index: 10;
  transition: all 0.3s ease;
  max-height: 80vh;
  overflow-y: auto;
  min-width: 50px;
  max-width: 200px;
}

.indicator-header {
  display: flex;
  align-items: center;
  cursor: pointer;
  transition: all 0.3s ease;
}

.indicator-icon {
  font-size: 16px;
  margin-right: 8px;
  transition: all 0.3s ease;
  color: #409eff;
  font-weight: bold;
}

.indicator-title {
  font-weight: bold;
  font-size: 14px;
  color: #606266;
  transition: all 0.3s ease;
  white-space: nowrap;
}

.indicator-items {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 8px;
  transition: all 0.3s ease;
}

.indicator-item {
  padding: 8px 12px;
  background-color: #ecf5ff;
  color: #409eff;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s;
  font-size: 13px;
  text-align: center;
  border: 1px solid transparent;
  min-width: 80px;
}

.indicator-item:hover {
  background-color: #409eff;
  color: white;
  transform: translateX(-2px);
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.3);
}

.indicator-item.active {
  background-color: #409eff;
  color: white;
  font-weight: bold;
  border-color: #409eff;
  transform: translateX(-2px);
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.3);
}
</style>

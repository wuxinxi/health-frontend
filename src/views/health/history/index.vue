 <!-- 
  ⚠️ DEPRECATED (废弃) - 2025-12-24
  【废弃原因】：统一维护
  【替代方案】：请使用 report2/HistoryTrend
-->
<template>
  <div class="history-detail-container" v-loading="loading">
    <!-- 报告指示器 -->
    <div class="history-indicator" v-if="hasHistorys">
      <div class="indicator-title">{{ $t('common.navigation') }}：</div>
      <div class="indicator-items">
        <div v-for="(item, index) in historyIndicators" :key="index" class="indicator-item"
          :class="{ active: activeHistory === item.id }" @click="scrollToHistory(item.id)">
          {{ item.name }}
        </div>
      </div>
    </div>

    <!-- 添加一个占位div，防止内容被固定导航遮挡 -->
    <div v-if="hasHistorys" style="height: 50px;"></div>

    <!-- <h2 style="display: flex; justify-content: center;">体检历史趋势</h2> -->
     <p></p>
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
  </div>
</template>

<script setup name="HealthHistory">
import { getArchiveById } from "@/api/health/archive";
import { getHistoryInfo } from '@/api/health/history';
import UserInfoCard from '@/components/UserInfoCard';
import { useRoute } from 'vue-router';
import BfHistory from './components/BfHistory.vue';
import BpHistory from './components/BpHistory.vue';
import BsHistory from './components/BsHistory.vue';
import ChoHistory from './components/ChoHistory.vue';
import ECGHistory from './components/ECGHistory.vue';
import HemoglobinHistory from './components/HemoglobinHistory.vue';
import RtcfHistory from './components/RtcfHistory.vue';
import Spo2History from './components/Spo2History.vue';
import TemperatureHistory from './components/TemperatureHistory.vue';
import AlcoholHistory from './components/AlcoholHistory.vue';
import UaHistory from './components/UaHistory.vue';
import UrineHistory from './components/UrineHistory.vue';
import VisionHistory from './components/VisionHistory.vue';
import WhrHistory from './components/WhrHistory.vue';
import Scl90History from './components/Scl90History.vue';
import TcmHistory from './components/TcmHistory.vue';
import MediaDiagnosisHistory from './components/MediaDiagnosisHistory.vue';
const route = useRoute()
import i18n from '@/language'

// 头部偏移量
const headerOffset = 140;

const data = ref({})
const loading = ref(true);
const activeHistory = ref('');
const historyIndicators = ref([]);
const hasHistorys = ref(false);
// 添加标志，用于区分滚动来源
const isScrollingFromClick = ref(false);

const userInfo = ref({
  avatar: '',
  name: '',
  gender: -1,
  birthday: null,
  selfPhone: '',
  address: ''
})

onMounted(() => {
  const archiveId = route.params.id
  const query = {
    archiveId: archiveId
  }
  getArchiveInfo(archiveId)

  getHistoryInfo(query).then((response) => {
    data.value = response.data;
    loading.value = false;
    generateHistoryIndicators();
    // 添加滚动监听
    window.addEventListener('scroll', handleScroll);
  }).catch(() => {
    loading.value = false;
  })
})

onUnmounted(() => {
  // 移除滚动监听
  window.removeEventListener('scroll', handleScroll);
})

// 处理滚动事件
function handleScroll() {
  // 如果是点击导航触发的滚动，不处理
  if (isScrollingFromClick.value) {
    return;
  }

  // 获取所有报告卡片
  const historyCards = historyIndicators.value.map(item => ({
    id: item.id,
    element: document.getElementById(item.id)
  })).filter(item => item.element);
  
  // 找到当前在视口中的报告
  const currentHistory = historyCards.find(item => {
    const rect = item.element.getBoundingClientRect();
    return rect.top <= headerOffset+200 && rect.bottom >= headerOffset+200;
  });
  
  if (currentHistory) {
    activeHistory.value = currentHistory.id;
  }
}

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

  if (data.value.tcmCiCheckupList && data.value.tcmCiCheckupList.length > 0) {
    indicators.push({ id: 'tcm-history', name: i18n.global.t('route.zytzbs') });
  }

  if (data.value.mediaDiagnosisCheckupList && data.value.mediaDiagnosisCheckupList.length > 0) {
    indicators.push({ id: 'diagnosis-history', name: i18n.global.t('route.diagnosis') });
  }

  historyIndicators.value = indicators;
  hasHistorys.value = indicators.length > 0;

}

// 滚动到指定报告
function scrollToHistory(historyId) {
  const element = document.getElementById(historyId);
  if (element) {
    const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
    const offsetPosition = elementPosition - headerOffset;
    
    // 设置标志和激活状态
    isScrollingFromClick.value = true;
    activeHistory.value = historyId;
    
    window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
    
    // 滚动结束后重置标志
    // 设置一个延时，确保滚动完成
    setTimeout(() => {
      isScrollingFromClick.value = false;
    }, 1000);
  }
}


function getArchiveInfo(archieId) {
  getArchiveById(archieId).then((response) => {
    userInfo.value = response.data
  })
}
</script>

<style scoped>
.history-detail-container {
  padding: 0px 20px 20px 20px;
  min-height: 100vh;
  position: relative;
  overflow-x: hidden;
}

.history-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: center;
  align-items: center;
  font-weight: bold;
  font-size: 1.1em;
}

/* 报告指示器样式 */
.history-indicator {
  display: flex;
  justify-content: center;
  background-color: #f5f7fa;
  padding: 10px 15px;
  border-radius: 4px;
  margin-bottom: 0px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  flex-wrap: wrap;
  position: fixed;
  top: 84px;
  left: 0px;
  right: 0px;
  z-index: 5;
  transition: all 0.3s ease;
}

.indicator-title {
  font-weight: bold;
  margin-right: 10px;
  white-space: nowrap;
  line-height: 34px;
}

.indicator-items {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.indicator-item {
  padding: 6px 12px;
  background-color: #ecf5ff;
  color: #409eff;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
  font-size: 14px;
  white-space: nowrap;
}

.indicator-item:hover {
  background-color: #409eff;
  color: white;
}

.indicator-item.active {
  background-color: #409eff;
  color: white;
  font-weight: bold;
}
</style>

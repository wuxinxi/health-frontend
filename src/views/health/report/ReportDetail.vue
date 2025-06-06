<template>
  <div class="report-detail-container" v-loading="loading">
    <!-- 报告指示器 -->
    <div class="report-indicator" v-if="hasReports">
      <div class="indicator-title">快速导航：</div>
      <div class="indicator-items">
        <div v-for="(item, index) in reportIndicators" :key="index" class="indicator-item"
          :class="{ active: activeReport === item.id }" @click="scrollToReport(item.id)">
          {{ item.name }}
        </div>
      </div>
    </div>

    <!-- 添加一个占位div，防止内容被固定导航遮挡 -->
    <div v-if="hasReports" style="height: 30px;"></div>

    <h2 style="display: flex; justify-content: center;">体检报告详情</h2>
    <UserInfoCard :user-info="userInfo" style="margin-bottom: 20px;" />
    <el-card id="bf-report" class="report-card" shadow="hover"
      v-if="data.bfCheckupList && data.bfCheckupList.length > 0">
      <template #header>
        <div class="card-header">
          <span>血脂报告</span>
        </div>
      </template>
      <BfReport :data="data.bfCheckupList" />
    </el-card>

    <el-card id="bo-report" class="report-card" shadow="hover"
      v-if="data.boCheckupList && data.boCheckupList.length > 0">
      <template #header>
        <div class="card-header">
          <span>血氧报告</span>
        </div>
      </template>
      <Spo2Report :data="data.boCheckupList" />
    </el-card>

    <el-card id="bp-report" class="report-card" shadow="hover"
      v-if="data.bpCheckupList && data.bpCheckupList.length > 0">
      <template #header>
        <div class="card-header">
          <span>血压报告</span>
        </div>
      </template>
      <BpReport :data="data.bpCheckupList" />
    </el-card>

    <el-card id="temperature-report" class="report-card" shadow="hover"
      v-if="data.temperatureList && data.temperatureList.length > 0">
      <template #header>
        <div class="card-header">
          <span>体温报告</span>
        </div>
      </template>
      <TemperatureReport :data="data.temperatureList" />
    </el-card>

    <el-card id="urine-report" class="report-card" shadow="hover" v-if="data.urineList && data.urineList.length > 0">
      <template #header>
        <div class="card-header">
          <span>尿常规报告</span>
        </div>
      </template>
      <UrineReport :data="data.urineList" />
    </el-card>

    <el-card id="vision-report" class="report-card" shadow="hover" v-if="data.visionList && data.visionList.length > 0">
      <template #header>
        <div class="card-header">
          <span>视力报告</span>
        </div>
      </template>
      <VisionReport :data="data.visionList" />
    </el-card>

    <el-card id="whr-report" class="report-card" shadow="hover"
      v-if="data.waistHipRateList && data.waistHipRateList.length > 0">
      <template #header>
        <div class="card-header">
          <span>腰臀比报告</span>
        </div>
      </template>
      <WhrReport :data="data.waistHipRateList" />
    </el-card>

    <el-card id="rtcf-report" class="report-card" shadow="hover"
      v-if="data.rtcfCheckupList && data.rtcfCheckupList.length > 0">
      <template #header>
        <div class="card-header">
          <span>人体成分报告</span>
        </div>
      </template>
      <RtcfReport :data="data.rtcfCheckupList" />
    </el-card>

    <el-card id="hemoglobin-report" class="report-card" shadow="hover"
      v-if="data.hemoglobinCheckupList && data.hemoglobinCheckupList.length > 0">
      <template #header>
        <div class="card-header">
          <span>血红蛋白报告</span>
        </div>
      </template>
      <HemoglobinReport :data="data.hemoglobinCheckupList" />
    </el-card>

    <el-card id="bs-report" class="report-card" shadow="hover"
      v-if="data.bsCheckupList && data.bsCheckupList.length > 0">
      <template #header>
        <div class="card-header">
          <span>血糖报告</span>
        </div>
      </template>
      <BsReport :data="data.bsCheckupList" />
    </el-card>

    <el-card id="ua-report" class="report-card" shadow="hover"
      v-if="data.uaCheckupList && data.uaCheckupList.length > 0">
      <template #header>
        <div class="card-header">
          <span>尿酸报告</span>
        </div>
      </template>
      <UaReport :data="data.uaCheckupList" />
    </el-card>

    <el-card id="cho-report" class="report-card" shadow="hover"
      v-if="data.cholesterolCheckupList && data.cholesterolCheckupList.length > 0">
      <template #header>
        <div class="card-header">
          <span>胆固醇报告</span>
        </div>
      </template>
      <ChoReport :data="data.cholesterolCheckupList" />
    </el-card>

    <el-card id="ecg-report" class="report-card" shadow="hover"
      v-if="data.ecgCheckupList && data.ecgCheckupList.length > 0">
      <template #header>
        <div class="card-header">
          <span>心电图报告</span>
        </div>
      </template>
      <ECGReport :data="data.ecgCheckupList" />
    </el-card>
  </div>
</template>

<script setup>
import { getArchiveById } from "@/api/health/archive";
import { getHistoryReport } from '@/api/health/history';
import UserInfoCard from '@/components/UserInfoCard';
import { useRoute } from 'vue-router';
import BfReport from './components/BfReport.vue';
import BpReport from './components/BpReport.vue';
import BsReport from './components/BsReport.vue';
import ChoReport from './components/ChoReport.vue';
import ECGReport from './components/ECGReport.vue';
import HemoglobinReport from './components/HemoglobinReport.vue';
import RtcfReport from './components/RtcfReport.vue';
import Spo2Report from './components/Spo2Report.vue';
import TemperatureReport from './components/TemperatureReport.vue';
import UaReport from './components/UaReport.vue';
import UrineReport from './components/UrineReport.vue';
import VisionReport from './components/VisionReport.vue';
import WhrReport from './components/WhrReport.vue';
const route = useRoute()

const data = ref({})
const loading = ref(true);
const activeReport = ref('');
const reportIndicators = ref([]);
const hasReports = ref(false);

const userInfo = ref({
  avatar: 'https://placeholder.co/100',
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

  getHistoryReport(query).then((response) => {
    data.value = response.data;
    loading.value = false;
    generateReportIndicators();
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
  const scrollPosition = window.scrollY;
  const headerOffset = 140; // 与 scrollToReport 中的偏移量保持一致
  
  // 获取所有报告卡片
  const reportCards = reportIndicators.value.map(item => ({
    id: item.id,
    element: document.getElementById(item.id)
  })).filter(item => item.element);
  
  // 找到当前在视口中的报告
  const currentReport = reportCards.find(item => {
    const rect = item.element.getBoundingClientRect();
    return rect.top <= headerOffset && rect.bottom >= headerOffset;
  });
  
  if (currentReport) {
    activeReport.value = currentReport.id;
  }
}

// 生成报告指示器数据
function generateReportIndicators() {
  const indicators = [];

  if (data.value.bfCheckupList && data.value.bfCheckupList.length > 0) {
    indicators.push({ id: 'bf-report', name: '血脂' });
  }

  if (data.value.boCheckupList && data.value.boCheckupList.length > 0) {
    indicators.push({ id: 'bo-report', name: '血氧' });
  }

  if (data.value.bpCheckupList && data.value.bpCheckupList.length > 0) {
    indicators.push({ id: 'bp-report', name: '血压' });
  }

  if (data.value.temperatureList && data.value.temperatureList.length > 0) {
    indicators.push({ id: 'temperature-report', name: '体温' });
  }

  if (data.value.urineList && data.value.urineList.length > 0) {
    indicators.push({ id: 'urine-report', name: '尿常规' });
  }

  if (data.value.visionList && data.value.visionList.length > 0) {
    indicators.push({ id: 'vision-report', name: '视力' });
  }

  if (data.value.waistHipRateList && data.value.waistHipRateList.length > 0) {
    indicators.push({ id: 'whr-report', name: '腰臀比' });
  }

  if (data.value.rtcfCheckupList && data.value.rtcfCheckupList.length > 0) {
    indicators.push({ id: 'rtcf-report', name: '人体成分' });
  }

  if (data.value.hemoglobinCheckupList && data.value.hemoglobinCheckupList.length > 0) {
    indicators.push({ id: 'hemoglobin-report', name: '血红蛋白' });
  }

  if (data.value.bsCheckupList && data.value.bsCheckupList.length > 0) {
    indicators.push({ id: 'bs-report', name: '血糖' });
  }

  if (data.value.uaCheckupList && data.value.uaCheckupList.length > 0) {
    indicators.push({ id: 'ua-report', name: '尿酸' });
  }

  if (data.value.cholesterolCheckupList && data.value.cholesterolCheckupList.length > 0) {
    indicators.push({ id: 'cho-report', name: '胆固醇' });
  }

  if (data.value.ecgCheckupList && data.value.ecgCheckupList.length > 0) {
    indicators.push({ id: 'ecg-report', name: '心电图' });
  }

  reportIndicators.value = indicators;
  hasReports.value = indicators.length > 0;

}

// 滚动到指定报告
function scrollToReport(reportId) {
  activeReport.value = reportId;
  const element = document.getElementById(reportId);
  if (element) {
    const headerOffset = 140; // 可根据实际 header 高度调整
    const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
    const offsetPosition = elementPosition - headerOffset;
    window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
  }
}


function getArchiveInfo(archieId) {
  getArchiveById(archieId).then((response) => {
    userInfo.value = response.data
  })
}
</script>

<style scoped>
.report-detail-container {
  padding: 0px 20px 20px 20px;
  min-height: 100vh;
  position: relative;
  overflow-x: hidden;
}

.report-card {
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
.report-indicator {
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
  z-index: 100;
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
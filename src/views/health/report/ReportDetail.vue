<template>
  <div class="report-detail-container" v-loading="loading">
    <h2>体检报告详情</h2>
    <UserInfoCard :user-info="userInfo" style="margin-bottom: 20px;" />
    <el-card class="report-card" shadow="hover" v-if="data.bfCheckupList && data.bfCheckupList.length > 0">
      <template #header>
        <div class="card-header">
          <span>血脂报告</span>
        </div>
      </template>
      <BfReport :data="data.bfCheckupList" />
    </el-card>

    <el-card class="report-card" shadow="hover" v-if="data.boCheckupList && data.boCheckupList.length > 0">
      <template #header>
        <div class="card-header">
          <span>血氧报告</span>
        </div>
      </template>
      <Spo2Report :data="data.boCheckupList" />
    </el-card>

    <el-card class="report-card" shadow="hover" v-if="data.bpCheckupList && data.bpCheckupList.length > 0">
      <template #header>
        <div class="card-header">
          <span>血压报告</span>
        </div>
      </template>
      <BpReport :data="data.bpCheckupList" />
    </el-card>

    <el-card class="report-card" shadow="hover" v-if="data.temperatureList && data.temperatureList.length > 0">
      <template #header>
        <div class="card-header">
          <span>体温报告</span>
        </div>
      </template>
      <TemperatureReport :data="data.temperatureList" />
    </el-card>

    <el-card class="report-card" shadow="hover" v-if="data.urineList && data.urineList.length > 0">
      <template #header>
        <div class="card-header">
          <span>尿常规报告</span>
        </div>
      </template>
      <UrineReport :data="data.urineList" />
    </el-card>

    <el-card class="report-card" shadow="hover" v-if="data.visionList && data.visionList.length > 0">
      <template #header>
        <div class="card-header">
          <span>视力报告</span>
        </div>
      </template>
      <VisionReport :data="data.visionList" />
    </el-card>

    <el-card class="report-card" shadow="hover" v-if="data.waistHipRateList && data.waistHipRateList.length > 0">
      <template #header>
        <div class="card-header">
          <span>腰臀比报告</span>
        </div>
      </template>
      <WhrReport :data="data.waistHipRateList" />
    </el-card>

    <el-card class="report-card" shadow="hover" v-if="data.rtcfCheckupList && data.rtcfCheckupList.length > 0">
      <template #header>
        <div class="card-header">
          <span>人体成分报告</span>
        </div>
      </template>
      <RtcfReport :data="data.rtcfCheckupList" />
    </el-card>

    <el-card class="report-card" shadow="hover" v-if="data.hemoglobinCheckupList && data.hemoglobinCheckupList.length > 0">
      <template #header>
        <div class="card-header">
          <span>血红蛋白报告</span>
        </div>
      </template>
      <HemoglobinReport :data="data.hemoglobinCheckupList" />
    </el-card>

    <el-card class="report-card" shadow="hover" v-if="data.bsCheckupList && data.bsCheckupList.length > 0">
      <template #header>
        <div class="card-header">
          <span>血糖报告</span>
        </div>
      </template>
      <BsReport :data="data.bsCheckupList" />
    </el-card>

    <el-card class="report-card" shadow="hover" v-if="data.uaCheckupList && data.uaCheckupList.length > 0">
      <template #header>
        <div class="card-header">
          <span>尿酸报告</span>
        </div>
      </template>
      <UaReport :data="data.uaCheckupList" />
    </el-card>

    <el-card class="report-card" shadow="hover" v-if="data.cholesterolCheckupList && data.cholesterolCheckupList.length > 0">
      <template #header>
        <div class="card-header">
          <span>胆固醇报告</span>
        </div>
      </template>
      <ChoReport :data="data.cholesterolCheckupList" />
    </el-card>

    <el-card class="report-card" shadow="hover" v-if="data.ecgCheckupList && data.ecgCheckupList.length > 0">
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
import UserInfoCard from '@/components/UserInfoCard'
import BfReport from './components/BfReport.vue';
import BpReport from './components/BpReport.vue';
import BsReport from './components/BsReport.vue';
import RtcfReport from './components/RtcfReport.vue';
import ChoReport from './components/ChoReport.vue';
import ECGReport from './components/ECGReport.vue';
import HemoglobinReport from './components/HemoglobinReport.vue';
import Spo2Report from './components/Spo2Report.vue';
import TemperatureReport from './components/TemperatureReport.vue';
import UaReport from './components/UaReport.vue';
import UrineReport from './components/UrineReport.vue';
import VisionReport from './components/VisionReport.vue';
import WhrReport from './components/WhrReport.vue';
import { useRoute } from 'vue-router'
const route = useRoute()
import { getArchiveById } from "@/api/health/archive";
import { getHistoryReport } from '@/api/health/history';

const data = ref({})
const loading = ref(true);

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
  }).catch(() => {
    loading.value = false;
  })
})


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
</style>
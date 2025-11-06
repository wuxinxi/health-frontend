<template>
  <div class="dataScreen-container">
    <div class="dev-overlay" v-if="isDev">
      <div class="dev-message">开发中，敬请期待</div>
    </div>
    <div class="dataScreen-content" ref="dataScreenRef">
      <div class="dataScreen-header">
        <div class="header-lf" w50rem h18rem flex justify-center items-center bg-dark>
          <Decoration1 style="width:567px;height:100%;" />
        </div>
        <div class="header-ct">
          <div class="header-ct-title">
            <span>{{ $t('common.systemTitle') }}</span>
          </div>

        </div>
        <div class="fullscreen-icon" @click="toggleFullScreen">
          <svg-icon :icon-class="isFullscreen ? 'exit-fullscreen' : 'fullscreen'" />
        </div>
        <div class="header-ri" w50rem h18rem flex justify-center items-center bg-dark>
          <Decoration1 style="width:567px;height:100%;" />
          <span class="header-time">{{ time }}</span>
        </div>
      </div>
      <div class="dataScreen-main">
        <div class="dataScreen-lf">
          <div class="dataScreen-top">
            <div class="dataScreen-main-title">
              <span>设备类型分布</span>
              <img src="./images/dataScreen-title.png" alt="" />
            </div>
            <div class="dataScreen-main-chart">
              <DeviceTypeChart :deviceTypeData="deviceStatistics" :deviceCount="deviceCount" />
            </div>
          </div>
          <div class="dataScreen-center">
            <div class="dataScreen-main-title">
              <span>男女比例</span>
              <img src="./images/dataScreen-title.png" alt="" />
            </div>
            <div class="dataScreen-main-chart">
              <MaleFemaleRatioChart :data="genderStatistics" />
            </div>
          </div>
          <div class="dataScreen-bottom">
            <div class="dataScreen-main-title">
              <span>年龄比例</span>
              <img src="./images/dataScreen-title.png" alt="" />
            </div>
            <div class="dataScreen-main-chart">
              <AgeRatioChart :ageData="ageData" />
            </div>
          </div>
        </div>
        <div class="dataScreen-ct">
          <div class="dataScreen-map">
            <DataStatistics class="dataScreen-data" :data="metrics" />
            <ChinaMapChart />
          </div>
          <div class="dataScreen-cb">
            <div class="dataScreen-main-title">
              <span>30天体检数趋势图</span>
              <img src="./images/dataScreen-title.png" alt="" />
            </div>
            <div class="dataScreen-main-chart">
              <OverNext30Chart :data="checkupTrend" />
            </div>
          </div>
        </div>
        <div class="dataScreen-rg">
          <div class="dataScreen-top">
            <div class="dataScreen-main-title">
              <span>机构排行</span>
              <img src="./images/dataScreen-title.png" alt="" />
            </div>
            <div class="dataScreen-main-chart">
              <HotPlateChart :chartData="deptRankingData" />
            </div>
          </div>
          <div class="dataScreen-center">
            <div class="dataScreen-main-title">
              <span>体检异常</span>
              <img src="./images/dataScreen-title.png" alt="" />
            </div>
            <div class="dataScreen-main-chart">
              <CheckupAbnormalChart :data="abnormalList" />
            </div>
          </div>
          <div class="dataScreen-bottom">
            <div class="dataScreen-main-title">
              <span>体检项目月排行Top10</span>
              <img src="./images/dataScreen-title.png" alt="" />
            </div>
            <div class="dataScreen-main-chart">
              <PlatformSourceChart :data="checkTypeRankingData" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";
// 导入所有子图表组件
import AgeRatioChart from "./components/AgeRatioChart.vue";
import CheckupAbnormalChart from "./components/CheckupAbnormalChart.vue";
import ChinaMapChart from "./components/ChinaMapChart.vue";
import DataStatistics from "./components/DataStatistics.vue";
import DeviceTypeChart from "./components/DeviceTypeChart.vue";
import HotPlateChart from "./components/HotPlateChart.vue";
import MaleFemaleRatioChart from "./components/MaleFemaleRatioChart.vue";
import OverNext30Chart from "./components/OverNext30Chart.vue";
import PlatformSourceChart from "./components/PlatformSourceChart.vue";

import { Decoration1 } from '@kjgl77/datav-vue3'
import SmartInterval from '@/utils/smartInterval'

import { getUserCheckupCountsByDays } from '@/api/health/checkups';
import { getUserAnnualStatisticsByDeptId } from '@/api/health/dashboard';
import { selectDeviceCounts } from '@/api/health/device';
import { getUserAgeStatistics, getUserCheckupCountStatistics, getUserCheckupStatistics, getUserGenderStatistics, getUserHealthsStatistics } from '@/api/health/user_healths_statistics';

import { getAbnormalList, getAbnormalTodayCount } from '@/api/health/checkups';

const genderStatistics = ref({
  man: 0,
  woman: 0
})

const deviceStatistics = ref([])
const deviceCount = ref(0)

const ageData = ref([])

const deptRankingData = ref([]);
const checkTypeRankingData = ref([]);
const abnormalList = ref([])

const metrics = ref({
  totalUsers: 0,
  newUsersToday: 0,
  totalCheckups: 0,
  todayCheckups: 0,
  todayAbnormal: 0,
});

const checkupTrend = ref([])

const dataScreenRef = ref(null); // 页面容器引用
const time = ref(''); // 当前时间
const isDev = ref(false); // 开发中状态控制
let timer = null; // 定时器变量
let smartInterval = null;

// 2. 页面挂载时执行（初始化缩放、监听窗口变化、启动时间更新）
onMounted(() => {
  updateDateTime()
  if (dataScreenRef.value) {
    dataScreenRef.value.style.transform = `scale(${getScale()}) translate(-50%, -50%)`;
    dataScreenRef.value.style.width = `1920px`;
    dataScreenRef.value.style.height = `1080px`;
  }
  window.addEventListener("resize", resize); // 监听窗口 resize 事件
  timer = setInterval(updateDateTime, 1000); // 每秒更新时间

  smartInterval = new SmartInterval({
    businessHours: ['08:00', '22:00'],
    peakHours: ['09:00-12:00', '14:00-16:00'],
    offHours: ['22:00', '08:00'],
    onTick: () => {
      getHealthsStatistics()
      getCheckupCountStatistics()
      getCheckupAbnormalList()
      getCheckupAbnormalTodayCount()
    },
    immediate: false,
  });
});

getGenderStatistics()
getDeviceCounts()
getAgeStatistics()
getAnnualStatisticsByDeptId()
getCheckupCountStatistics()
getHealthsStatistics()
getCheckupCountsByDays()
getCheckupStatistics(1)
getCheckupAbnormalList()
getCheckupAbnormalTodayCount()

function getGenderStatistics() {
  getUserGenderStatistics().then(res => {
    const statistics = res.data
    const maleCount = statistics.maleCount
    const femaleCount = statistics.femaleCount
    const count = maleCount + femaleCount
    genderStatistics.value = {
      man: maleCount/count,
      woman: femaleCount/count
    }
  })
}

function getDeviceCounts(){
  selectDeviceCounts().then(res=>{
    const data = res.data.map(item => ({
      value: item.device_count,
      name: getDeviceName(item.device_type)
    }));
    deviceStatistics.value = data
    deviceCount.value = data.reduce((a, b) => a + b.value, 0); 
  })
}

function getDeviceName(type) {
  switch(type) {
    case 0: return '便携式健康一体机';
    case 1: return '分体式健康一体机';
    case 2: return 'AI健康管理机器人';
    case 3: return '双联屏健康一体机';
    case 4: return '组合式健康一体机';
    case 5: return '物联网血压计';
    case 6: return '物联网血糖仪';
    default: return '未知设备';
  }
}

function getAgeStatistics() {
  getUserAgeStatistics().then(res => {
    const statistics = res.data
    const age0_18 = statistics.age0_18
    const age19_30 = statistics.age19_30
    const age31_45 = statistics.age31_45
    const age46_60 = statistics.age46_60
    const age61_75 = statistics.age61_75
    const age75Plus = statistics.age75Plus

    ageData.value = [
    { value: age0_18, name: '0-18岁' },
    { value: age19_30, name: '19-30岁' },
    { value: age31_45, name: '31-45岁' },
    { value: age46_60, name: '46-60岁' },
    { value: age61_75, name: '61-75岁' },
    { value: age75Plus, name: '75岁以上' },
    ]

  })
}

function getAnnualStatisticsByDeptId() {
  getUserAnnualStatisticsByDeptId().then(res => {
    const maxCount = res.rows.reduce((acc, item) => acc + item.count, 0); 
    deptRankingData.value = res.rows.map(item => ({
      value: item.count,
      name: item.deptName,
      percentage: `${Math.round(item.count / maxCount * 100)}%`,
      maxValue: maxCount
    }));
  })
}

function getCheckupCountStatistics() {
  getUserCheckupCountStatistics().then(res => {
    const statistics = res.data
    metrics.value.totalCheckups = statistics.medicalCount
    const todayCheckups = statistics.todayNewMedicalCount
    metrics.value.todayCheckups = todayCheckups

  })
}

function getHealthsStatistics() {
  getUserHealthsStatistics().then(res => {
    const statistics = res.data
    metrics.value.totalUsers = statistics.userCount

    const todayNewUserCount = statistics.todayNewUserCount
    metrics.value.newUsersToday = todayNewUserCount

  })
}

function getCheckupCountsByDays(){
  getUserCheckupCountsByDays().then(res => {
    // 格式转换
    checkupTrend.value = res.data.map(item => {
      return {
        checkupDay: item.checkup_day,
        dailyCheckupCount: item.daily_checkup_count
      }
    })
  })
}

// 体检类型占比计算
function getCheckupStatistics(range) {
  getUserCheckupStatistics(range).then(res => {
    const statistics = res.data
    const totalCount = statistics.checkupCount
    if (totalCount === 0) { return }

    checkTypeRankingData.value = statistics
  })
}

// 获取异常数据
function getCheckupAbnormalList() {
  getAbnormalList().then(res => {
    const isSame = JSON.stringify(res.data) === JSON.stringify(abnormalList.value)
    if (isSame) { return }    
    abnormalList.value = res.data
  })
}

// 查询检查异常今日数量
function getCheckupAbnormalTodayCount(){
  getAbnormalTodayCount().then(res => {
    metrics.value.todayAbnormal = res.data
  })
}

const isFullscreen = ref(false);

const toggleFullScreen = async () => {
  if (!document.fullscreenElement) {
    try {
      await document.documentElement.requestFullscreen();
      isFullscreen.value = true;
    } catch (err) {
      console.error('Error attempting to enable fullscreen:', err);
    }
  } else {
    if (document.exitFullscreen) {
      await document.exitFullscreen();
      isFullscreen.value = false;
    }
  }
};

// 3. 响应式缩放逻辑（根据窗口尺寸计算缩放比例）
const resize = () => {
  if (dataScreenRef.value) {
    dataScreenRef.value.style.transform = `scale(${getScale()}) translate(-50%, -50%)`;
  }
};

// 4. 计算缩放比例（以 1920*1080 为基准，取宽高缩放的最小值）
const getScale = (width = 1920, height = 1080) => {
  let ww = window.innerWidth / width;
  let wh = window.innerHeight / height;
  return ww < wh ? ww : wh;
};

// 5. 更新当前时间（格式：年-月-日 时:分:秒，补零处理）
const updateDateTime = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = (now.getMonth() + 1).toString().padStart(2, '0'); // 月份从0开始，补零为两位数
  const day = now.getDate().toString().padStart(2, '0'); // 日期补零
  const hours = now.getHours().toString().padStart(2, '0'); // 小时补零
  const minutes = now.getMinutes().toString().padStart(2, '0'); // 分钟补零
  const seconds = now.getSeconds().toString().padStart(2, '0'); // 秒数补零
  time.value = `${year}年${month}月${day}日 ${hours}:${minutes}:${seconds}`;
};

// 6. 页面卸载前清理（移除事件监听、清除定时器）
onBeforeUnmount(() => {
  window.removeEventListener("resize", resize);
  if (timer) clearInterval(timer); 

  if (smartInterval) {
    smartInterval.dispose();
    smartInterval = null;
  }
});
</script>

<style lang="scss" scoped>
@import "./index.scss";

.dev-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(5px);
  z-index: 9999;
  display: flex;
  justify-content: center;
  align-items: center;
}

.dev-message {
  color: white;
  font-size: 2rem;
  font-weight: bold;
  text-shadow: 0 0 10px rgba(0, 0, 0, 0.5);
}

.fullscreen-icon {
  position: absolute;
  top: 15px;
  right: 5px;
  z-index: 10;
  cursor: pointer;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #7ec6ff;
  transition: all 0.3s;
}

.fullscreen-icon:hover {
  color: #ffffff;
  transform: scale(1.1);
}
</style>
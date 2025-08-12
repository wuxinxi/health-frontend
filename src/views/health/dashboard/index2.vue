<template>
    <div class="dashboard-container">
          <!-- Top Header -->
      <div class="main-header">
        <img src="@/assets/dashboard/pic-top-bg.png" alt="Header Background"  class="header-bg-img" />
        <div class="fullscreen-icon" @click="toggleFullScreen">
          <svg-icon :icon-class="isFullscreen ? 'exit-fullscreen' : 'fullscreen'" />
        </div>
        <div class="main-title-container">
          <h1 class="main-title">{{ $t('common.systemTitle') }}</h1>
        </div>

        <div class="time-value">{{ currentDateTime }}</div>

        <div class="header-stats-top">

          <tile-item  
            :icon="statistics[0].icon" 
            title="建档人数" 
            value="3000"
            gradient="linear-gradient(rgba(255,123,126,0)0,rgba(255,123,126,.2) 93%,#ff7b7e 100%)" />
          <tile-item  
            icon="images/dashboard-2-bg.png" 
            title="今日新增用户" 
            value="3000"
            gradient="linear-gradient(rgba(161,103,241,0)0,rgba(161,103,241,.2) 93%,#a167f1 100%)" />

          <tile-item  icon="images/dashboard-2-bg.png" title="今日新增用户" value="3000" />
          <tile-item  icon="images/dashboard-2-bg.png" title="今日新增用户" value="3000" />
          <tile-item  icon="images/dashboard-2-bg.png" title="今日新增用户" value="3000" />
          <tile-item  icon="images/dashboard-2-bg.png" title="今日新增用户" value="3000" />
        
        
        </div>
      </div>
  </div>
</template>

<script setup>

import cottage from '@/assets/dashboard/icon-cottage.png';
import SvgIcon from '@/components/SvgIcon/index.vue';
import TileItem from '@/views/components/TileItem.vue';
import { onMounted, onUnmounted, reactive, ref } from 'vue';

const isFullscreen = ref(false);
const currentDateTime = ref('');
let timer = null;

const statistics = reactive([
  {
    icon: cottage,
    title: '今日新增用户',
    value: '3000'
  },
  {
    icon: '@/assets/images/dashboard-2-bg.png',
    title: '今日新增用户',
    value: '3000'
  },
  {
    icon: '@/assets/images/dashboard-2-bg.png',
  }
])

const toggleFullScreen = () => {

}

const updateDateTime = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  const day = now.getDate().toString().padStart(2, '0');
  const hours = now.getHours().toString().padStart(2, '0');
  const minutes = now.getMinutes().toString().padStart(2, '0');
  const seconds = now.getSeconds().toString().padStart(2, '0');
  currentDateTime.value = `${year}年${month}月${day}日 ${hours}:${minutes}:${seconds}`;
};

onMounted(() => {
  updateDateTime();
  timer = setInterval(updateDateTime, 1000);

  console.log(typeof cottage);
  

});

onUnmounted(() => {
  if (timer) {
    clearInterval(timer);
  }
});

</script>

<style scoped>
.dashboard-container {
    width: 100%;
    height: 100vh;
    display: flex;
    flex-direction: column;
    color: #fff;
    overflow: hidden;
    background: #0a141f url('@/assets/images/dashboard-2-bg.png') no-repeat top center;
  }

.main-header {
  width: 100%;
  height: 130px; /* Adjust as needed */
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
}

.header-bg-img {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover; /* Cover the area, might crop */
  z-index: 1;
}

.main-title-container {
  position: relative;
  z-index: 2;
  text-align: center;
}

.header-item {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  max-width: 200px;
  background-color: red;
  gap: 10px;
}

.header-item-icon {
  display: flex;
  align-items: center; 
  justify-content: center;
  background-color: greenyellow;
  padding: 10px;
}

.header-item-icon img{
  width: 20px; 
  height: 20px;
}

.main-title {
  font-size: 1.8em; /* Adjusted for better presence */
  color: #ffffff;
  margin-top: -30px;
  font-weight: bold;
  text-shadow: 0 0 10px rgba(0, 123, 255, 0.7);
}

.header-stats-top {
  position: absolute;
  bottom: 10px;
  left: 15px;
  top: 140px;
  right: 15px;
  display: flex;
  flex: 1;
  justify-content: space-between;
  align-items: center;
  font-size: 0.9em;
  color: #7ec6ff;
  z-index: 2;
  padding: 10px 20px;
}

.fullscreen-icon {
  position: absolute;
  top: 20px;
  right: 20px;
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

.time-value {
  position: absolute;
  right: 20px;
  top: 70px;
  min-width: 350px;
  font-size: 1.3em;
  color: #00ff9d;
  font-weight: bold;
  letter-spacing: 2px;
  text-shadow: 0 0 15px rgba(0, 255, 157, 0.8),
               0 0 30px rgba(0, 255, 157, 0.4);
}
</style>
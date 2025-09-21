<template>
  <div class="data-statistics-container">
    <div class="stat-card total-systems">
      <div class="stat-icon">
        <img class="svg-icon" :src="countUsers" alt="系统总用户图标"/>
      </div>
      <div class="stat-content">
        <div class="stat-title">系统总用户</div>
        <div class="stat-value">
          <count-up :end-val="data.totalUsers" :duration="2.5" :decimals="0" />
        </div>
      </div>
    </div>

    <div class="stat-card today-new">
      <div class="stat-icon">
        <img class="svg-icon" :src="countUsersToday" alt="今日新增用户图标"/>
      </div>
      <div class="stat-content">
        <div class="stat-title">今日新增</div>
        <div class="stat-value">
          <count-up :end-val="data.newUsersToday" :duration="2.5" :decimals="0" />
        </div>
      </div>
    </div>

    <div class="stat-card today-checkup">
      <div class="stat-icon">
        <img class="svg-icon" :src="countCheckupsToday" alt="今日检查图标"/>
      </div>
      <div class="stat-content">
        <div class="stat-title">今日体检</div>
        <div class="stat-value"> 
          <count-up :end-val="data.todayCheckups" :duration="2.5" :decimals="0" />
        </div>
      </div>
    </div>

    <div class="stat-card total-checkup">
      <div class="stat-icon">
        <img class="svg-icon" :src="countCheckups" alt="总检查图标"/>
      </div>
      <div class="stat-content">
        <div class="stat-title">总体检</div>
        <div class="stat-value">
          <count-up :end-val="data.totalCheckups" :duration="2.5" :decimals="0" />
        </div>
      </div>
    </div>

    <div class="stat-card today-abnormal">
      <div class="stat-icon">
        <svg-icon icon-class="chrono" />
      </div>
      <div class="stat-content">
        <div class="stat-title">今日异常</div>
        <div class="stat-value">
          <count-up :end-val="data.todayAbnormal" :duration="2.5" :decimals="0" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import SvgIcon from '@/components/SvgIcon';
import countUsers from '@/assets/images/count_users.svg';
import countUsersToday from '@/assets/images/count_users_today.svg';
import countCheckupsToday from '@/assets/images/count_checkups_today.svg';
import countCheckups from '@/assets/images/count_checkups.svg';
import CountUp from '@/views/components/CountUp.vue'

defineProps({
  data: {
    type: Object,
    default:  {
      totalUsers: 0,
      newUsersToday: 0,
      totalCheckups: 0,
      todayCheckups: 0,
      todayAbnormal: 0,
    },
  },
})
</script>

<style scoped>
.data-statistics-container {
  display: flex;
  justify-content: space-between;
}

.stat-card {
  flex: 1;
  margin: 0 5px;
  padding: 5px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  color: white;
  background: linear-gradient(
    135deg,
    rgba(16, 57, 104, 0.8) 0%,
    rgba(0, 102, 204, 0.8) 100%
  );
  transition: all 0.3s;
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 150, 255, 0.3);
}

.stat-icon {
  font-size: 15px;
  margin-right: 15px;
  margin-left: 10px;
  color: rgba(255, 255, 255, 0.7);
}

.stat-content {
  flex: 1;
  letter-spacing: 2px;
}

.stat-title {
  font-size: 15px;
  margin-bottom: 5px;
  color: rgba(255, 255, 255, 0.9);
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
}

.total-systems {
  border-left: 4px solid #1890ff;
}

.today-new {
  border-left: 4px solid #13c2c2;
}

.today-checkup {
  border-left: 4px solid #722ed1;
}

.total-checkup {
  border-left: 4px solid #fa8c16;
}

.today-abnormal {
  border-left: 4px solid #f5222d;
}

.svg-icon {
  height: 24px;
  width: 24px;
}
</style>

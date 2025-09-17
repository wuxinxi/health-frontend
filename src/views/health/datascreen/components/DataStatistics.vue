<template>
  <div class="data-statistics-container">
    <div class="stat-card total-systems">
      <div class="stat-icon">
        <svg-icon icon-class="monitor" />
      </div>
      <div class="stat-content">
        <div class="stat-title">系统总用户</div>
        <div class="stat-value">{{ data.totalUsers }}</div>
      </div>
    </div>

    <div class="stat-card today-new">
      <div class="stat-icon">
        <svg-icon icon-class="user" />
      </div>
      <div class="stat-content">
        <div class="stat-title">今日新增</div>
        <div class="stat-value">{{ data.newUsersToday }}</div>
      </div>
    </div>

    <div class="stat-card today-checkup">
      <div class="stat-icon">
        <svg-icon icon-class="form" />
      </div>
      <div class="stat-content">
        <div class="stat-title">今日体检</div>
        <div class="stat-value">{{ data.todayCheckups }}</div>
      </div>
    </div>

    <div class="stat-card total-checkup">
      <div class="stat-icon">
        <svg-icon icon-class="chart" />
      </div>
      <div class="stat-content">
        <div class="stat-title">总体检</div>
        <div class="stat-value">{{ data.totalCheckups }}</div>
      </div>
    </div>

    <div class="stat-card today-abnormal">
      <div class="stat-icon">
        <svg-icon icon-class="warning" />
      </div>
      <div class="stat-content">
        <div class="stat-title">今日异常</div>
        <div class="stat-value">{{ data.todayAbnormal }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import SvgIcon from '@/components/SvgIcon';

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
  color: rgba(255, 255, 255, 0.7);
}

.stat-content {
  flex: 1;
}

.stat-title {
  font-size: 12px;
  margin-bottom: 10px;
  color: rgba(255, 255, 255, 0.8);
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
</style>

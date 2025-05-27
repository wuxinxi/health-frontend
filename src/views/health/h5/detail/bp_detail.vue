<template>
  <div class="bp-detail-container">
    <div class="header-card" :class="{ 'collapsed': isCollapsed }">
      <div class="header-title" @click="toggleCollapse">
        <span>高血压的诊断标准</span>
        <el-icon class="collapse-icon" :class="{ 'is-collapsed': isCollapsed }">
          <ArrowDown />
        </el-icon>
      </div>
      <div class="header-content" v-show="!isCollapsed">
        <div class="criteria">
          <div class="criteria-item">
            <div class="criteria-title">一级高血压</div>
            <div class="criteria-content">
              <div class="pressure-value">收缩压：140-159 mmHg</div>
              <div class="pressure-value">舒张压：90-99 mmHg</div>
            </div>
          </div>
          <div class="criteria-item">
            <div class="criteria-title">二级高血压</div>
            <div class="criteria-content">
              <div class="pressure-value">收缩压：160-179 mmHg</div>
              <div class="pressure-value">舒张压：100-109 mmHg</div>
            </div>
          </div>
          <div class="criteria-item">
            <div class="criteria-title">三级高血压</div>
            <div class="criteria-content">
              <div class="pressure-value">收缩压：≥180 mmHg</div>
            </div>
          </div>
        </div>
        <div class="measurement-advice">
          <div class="advice-title">测量建议</div>
          <div class="advice-content">
            <div class="advice-item">
              <el-icon><Timer /></el-icon>
              <span>测量时间：每天早晨（6:00-9:00）和晚上（18:00-21:00）各测一次</span>
            </div>
            <div class="advice-item">
              <el-icon><Warning /></el-icon>
              <span>测量前：安静休息10-15分钟</span>
            </div>
            <div class="advice-item">
              <el-icon><Position /></el-icon>
              <span>测量姿势：血压计与心脏、肱动脉保持同一水平</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="chart-container">
      <div class="chart-title">血压趋势图</div>
      <div class="chart">
        <div class="chart-canvas">
          <TrendChart :data="chartData" />
        </div>
      </div>
      <div class="chart-info" v-if="latestRecord">
        <div class="info-item">
          <div class="info-label">{{ $t('views.bp.indicators.systolic') }}</div>
          <div class="info-value">{{ latestRecord.systolic }}</div>
        </div>
        <div class="info-item">
          <div class="info-label">{{ $t('views.bp.indicators.diastolic') }}</div>
          <div class="info-value">{{ latestRecord.diastolic }}</div>
        </div>
        <div class="info-item">
          <div class="info-label">{{ $t('views.bp.indicators.heartRate') }}</div>
          <div class="info-value">{{ latestRecord.heartRate }}</div>
        </div>
      </div>
    </div>
    
    <div class="records-container">
      <div class="records-title">历史记录</div>
      <div class="records-table">
        <div class="table-header">
          <div class="header-cell">收缩压</div>
          <div class="header-cell">舒张压</div>
          <div class="header-cell">心率</div>
          <div class="header-cell">时间</div>
        </div>
        <div class="table-body">
          <div class="table-row" v-for="(record, index) in records" :key="index">
            <div class="body-cell">{{ record.systolic }}</div>
            <div class="body-cell">{{ record.diastolic }}</div>
            <div class="body-cell">{{ record.heartRate }}</div>
            <div class="body-cell">{{ record.time }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { ArrowDown, Timer, Warning, Position } from '@element-plus/icons-vue';
import { useRoute } from 'vue-router';
import i18n from '@/language';
import TrendChart from '@/components/TrendChart';

import { getRecentCheckupListByCheckType } from '@/api/health/h5';

const route = useRoute();

// 模拟数据 - 实际应用中应该从API获取
const latestRecord = ref({
  systolic: 140,
  diastolic: 95,
  heartRate: 90,
  time: '2025-02-16 20:14:47'
});

const records = ref([
  { systolic: 0, diastolic: 0, heartRate: 0, time: '2025-05-24 13:03' },
  { systolic: 0, diastolic: 0, heartRate: 0, time: '2025-05-24 13:03' },
  { systolic: 140, diastolic: 35, heartRate: 90, time: '2025-02-16 20:14:47' },
  { systolic: 112, diastolic: 95, heartRate: 92, time: '2025-02-16 20:14:47' },
  { systolic: 140, diastolic: 35, heartRate: 90, time: '2024-11-19 20:43:09' },
  { systolic: 112, diastolic: 95, heartRate: 92, time: '2024-11-19 20:43:09' },
  { systolic: 112, diastolic: 95, heartRate: 92, time: '2025-04-07 15:56:18' }
]);

// 趋势图数据
const chartData = reactive({
  labels: [],
  datasets: [{
    label: i18n.global.t('views.bp.indicators.systolic'),
    data: [],
    borderColor: '#FF6384'
  }, {
    label: i18n.global.t('views.bp.indicators.diastolic'),
    data: [],
    borderColor: '#36A2EB'
  }, {
    label: i18n.global.t('views.bp.indicators.heartRate'),
    data: [],
    borderColor: '#4BC0C0'
  }]
});

onMounted(() => {
  // 在实际应用中，这里应该调用API获取数据
  // 模拟从记录中生成图表数据
  chartData.labels = records.value.map(item => item.time);
  chartData.datasets[0].data = records.value.map(item => item.systolic);
  chartData.datasets[1].data = records.value.map(item => item.diastolic);
  chartData.datasets[2].data = records.value.map(item => item.heartRate);

  getRecentCheckupListByCheckType(1,'BP').then(res => {
    
  })
});

const isCollapsed = ref(true);
const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value;
};
</script>

<style scoped>
.bp-detail-container {
  padding: 15px;
  background-color: #f5f7fa;
  min-height: 100vh;
  font-family: Arial, sans-serif;
}

.header {
  background-color: #fff;
  border-radius: 8px;
  padding: 15px;
  margin-bottom: 15px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.title {
  font-size: 18px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 10px;
  text-align: center;
}

.criteria {
  margin-bottom: 15px;
}

.criteria-item {
  margin-bottom: 8px;
}

.criteria-title {
  font-weight: bold;
  color: #303133;
}

.criteria-content {
  color: #606266;
}

.measurement-advice {
  background-color: #f0f9eb;
  padding: 10px;
  border-radius: 4px;
  color: #67c23a;
  font-size: 14px;
  line-height: 1.5;
}

.chart-container {
  background-color: #fff;
  border-radius: 8px;
  padding: 15px;
  margin-bottom: 15px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.chart-title {
  font-size: 16px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 15px;
  text-align: center;
}

.chart {
  height: 200px;
  margin-bottom: 15px;
}

.chart-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.chart-info {
  display: flex;
  justify-content: space-around;
  padding-top: 10px;
  border-top: 1px solid #ebeef5;
}

.info-item {
  text-align: center;
}

.info-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 5px;
}

.info-value {
  font-size: 18px;
  font-weight: bold;
  color: #303133;
}

.records-container {
  background-color: #fff;
  border-radius: 8px;
  padding: 15px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.records-title {
  font-size: 16px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 15px;
  text-align: center;
}

.records-table {
  width: 100%;
  border-collapse: collapse;
}

.table-header {
  display: flex;
  background-color: #f5f7fa;
  padding: 10px 0;
  font-weight: bold;
  color: #606266;
  border-bottom: 1px solid #ebeef5;
}

.header-cell {
  flex: 1;
  text-align: center;
  font-size: 14px;
}

.table-body {
  max-height: 300px;
  overflow-y: auto;
}

.table-row {
  display: flex;
  padding: 10px 0;
  border-bottom: 1px solid #ebeef5;
}

.body-cell {
  flex: 1;
  text-align: center;
  font-size: 14px;
  color: #606266;
}

.header-card {
  background: linear-gradient(135deg, #f5f7fa 0%, #ffffff 100%);
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  margin-bottom: 16px;
  overflow: hidden;
  transition: all 0.3s ease;
}

.header-title {
  padding: 16px;
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  user-select: none;
}

.collapse-icon {
  transition: transform 0.3s ease;
  font-size: 20px;
  color: #909399;
}

.collapse-icon.is-collapsed {
  transform: rotate(-180deg);
}

.header-content {
  padding: 0 16px 16px;
}

.criteria {
  margin-bottom: 20px;
}

.criteria-item {
  background: rgba(255, 255, 255, 0.8);
  border-radius: 8px;
  padding: 12px 16px;
  margin-bottom: 12px;
  border: 1px solid #ebeef5;
}

.criteria-title {
  color: #409eff;
  font-weight: 600;
  margin-bottom: 8px;
  font-size: 16px;
}

.criteria-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.pressure-value {
  color: #606266;
  font-size: 14px;
}

.measurement-advice {
  background: #f0f9eb;
  border-radius: 8px;
  padding: 16px;
}

.advice-title {
  color: #67c23a;
  font-weight: 600;
  margin-bottom: 12px;
  font-size: 16px;
}

.advice-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.advice-item {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #606266;
  font-size: 14px;
}

.advice-item .el-icon {
  color: #67c23a;
  font-size: 18px;
}

.collapsed {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
}
</style>
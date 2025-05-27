<template>
  <div class="bp-detail-container">
    <div class="header">
      <div class="title">高血压的诊断标准</div>
      <div class="criteria">
        <div class="criteria-item">
          <div class="criteria-title">一、一级高血压：</div>
          <div class="criteria-content">收缩压140-159mmHg；舒张压90-99mmHg；</div>
        </div>
        <div class="criteria-item">
          <div class="criteria-title">二、二级高血压：</div>
          <div class="criteria-content">收缩压160-179mmHg；舒张压100-109mmHg；</div>
        </div>
        <div class="criteria-item">
          <div class="criteria-title">三、三级高血压：</div>
          <div class="criteria-content">收缩压>=180mmHg</div>
        </div>
      </div>
      <div class="measurement-advice">
        高血压患者，应该每天（6:00-9:00）和晚（18:00-21:00）各测一次。
        测量前要：安静休息、定时、定体位、定臂压计、测量前应休息10-15分钟，血压计应与心脏、肱动脉在同一水平位，坐位时动脉平肘部助软垫，卧位时肱动脉应与胸骨同一水平。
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
import { useRoute } from 'vue-router';
import i18n from '@/language';
import TrendChart from '@/components/TrendChart';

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
});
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
</style>
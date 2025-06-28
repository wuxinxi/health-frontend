<template>
  <div class="bs-detail-container">
    <div class="header-card" :class="{ 'collapsed': isCollapsed }">
      <div class="header-title" @click="toggleCollapse">
        <span>血糖的诊断标准</span>
        <el-icon class="collapse-icon" :class="{ 'is-collapsed': isCollapsed }">
          <ArrowDown />
        </el-icon>
      </div>
      <div class="header-content" v-show="!isCollapsed">
        <div class="criteria">
          <div class="criteria-item">
            <div class="criteria-title">空腹血糖</div>
            <div class="criteria-content">
              <div class="value-item">正常：3.9-6.1 mmol/L</div>
              <div class="value-item">糖耐量受损：6.1-7.0 mmol/L</div>
              <div class="value-item">糖尿病：≥7.0 mmol/L</div>
            </div>
          </div>
          <div class="criteria-item">
            <div class="criteria-title">餐后2小时血糖</div>
            <div class="criteria-content">
              <div class="value-item">正常：<7.8 mmol/L</div>
              <div class="value-item">糖耐量受损：7.8-11.1 mmol/L</div>
              <div class="value-item">糖尿病：≥11.1 mmol/L</div>
            </div>
          </div>
        </div>
        <div class="measurement-advice">
          <div class="advice-title">{{ $t('common.measurementSuggestions') }}</div>
          <div class="advice-content">
            <div class="advice-item">
              <el-icon><Timer /></el-icon>
              <span>空腹测量：晨起空腹8小时以上</span>
            </div>
            <div class="advice-item">
              <el-icon><Warning /></el-icon>
              <span>餐后测量：正餐后2小时</span>
            </div>
            <div class="advice-item">
              <el-icon><Position /></el-icon>
              <span>测量前：保持手部清洁干燥</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <div class="chart-container">
      <div class="chart-title">{{ $t('common.historyTrends') }}</div>
      <TrendChart :data="chartData" />
    </div>
    
    <h5-record-card :records="records" :trailing="false">
      <template #leading-content="{ record} ">
        <span class="leading-wrapper">{{ record.bs }}</span>
      </template>
      <template #trailing-content="{ record }">
         {{ record.bs }}
      </template>

    </h5-record-card>
    <!-- <div class="records-container">
      <div class="records-title">{{ $t('views.recentList') }}</div>
      <div class="records-table">
        <div class="table-header">
          <div class="header-cell">{{ $t('views.bs.indicators.bs') }}</div>
          <div class="header-cell">{{ $t('common.checkupTime') }}</div>
        </div>
        <div class="table-body">
          <div class="table-row" v-for="(record, index) in records" :key="index">
            <div class="body-cell">{{ record.bs }}</div>
            <div class="body-cell">{{ record.measuredAt }}</div>
          </div>
        </div>
      </div>
    </div> -->
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { ArrowDown, Timer, Warning, Position } from '@element-plus/icons-vue';
import i18n from '@/language';
import TrendChart from '@/components/TrendChart';
import { CHECK_TYPE } from '@/constants/check_type_constants';
import { getRecentCheckupListByCheckType } from '@/api/health/h5';
import useH5Store from '@/store/modules/h5'
import H5RecordCard from '@/components/HealthDetail/H5RecordCard';

const h5Store = useH5Store()
const records = ref([]);

// 趋势图数据
const chartData = reactive({
  labels: [],
  datasets: [{
    label: i18n.global.t('views.bs.indicators.bs'),
    data: [],
    borderColor: '#FF6384'
  }]
});

onMounted(() => {
  getRecentCheckupListByCheckType(h5Store.archiveId, CHECK_TYPE.BG).then(res => {
    records.value = res.data;

    chartData.labels = records.value.map(item => item.measuredAt);
    chartData.datasets[0].data = records.value.map(item => item.bs);
  });
});

const isCollapsed = ref(true);
const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value;
};
</script>

<style scoped>
.bs-detail-container {
  padding: 15px;
  background-color: #f5f7fa;
  min-height: 100vh;
  font-family: Arial, sans-serif;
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

.value-item {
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

.collapsed {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
}
</style>
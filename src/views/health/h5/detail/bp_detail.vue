<template>
  <div class="bp-detail-container">
    <div class="header-card" :class="{ 'collapsed': isCollapsed }">
      <div class="header-title" @click="toggleCollapse">
        <span>{{ $t('h5.view.bpCheckupStd') }}</span>
        <el-icon class="collapse-icon" :class="{ 'is-collapsed': isCollapsed }">
          <ArrowDown />
        </el-icon>
      </div>
      <div class="header-content" v-show="!isCollapsed">
        <div class="criteria">
          <div class="criteria-item">
            <div class="criteria-title">{{ $t('h5.view.bpGrade1')}}</div>
            <div class="criteria-content">
              <div class="pressure-value">{{ $t('views.bp.indicators.systolic') }}：140-159 mmHg</div>
              <div class="pressure-value">{{ $t('views.bp.indicators.diastolic') }}：90-99 mmHg</div>
            </div>
          </div>
          <div class="criteria-item">
            <div class="criteria-title">{{ $t('h5.view.bpGrade2')}}</div>
            <div class="criteria-content">
              <div class="pressure-value">{{ $t('views.bp.indicators.systolic') }}：160-179 mmHg</div>
              <div class="pressure-value">{{ $t('views.bp.indicators.diastolic') }}：100-109 mmHg</div>
            </div>
          </div>
          <div class="criteria-item">
            <div class="criteria-title">{{ $t('h5.view.bpGrade3')}}</div>
            <div class="criteria-content">
              <div class="pressure-value">{{ $t('views.bp.indicators.systolic') }}：≥180 mmHg</div>
              <div class="pressure-value">{{ $t('views.bp.indicators.diastolic') }}：≥110 mmHg</div>
            </div>
          </div>
        </div>
        <div class="measurement-advice">
          <div class="advice-title">{{ $t('common.measurementSuggestions') }}</div>
          <div class="advice-content">
            <div class="advice-item">
              <el-icon>
                <Timer />
              </el-icon>
              <span>{{ $t('views.bp.measurementAdvice') }}</span>
            </div>
          
          </div>
        </div>
      </div>
    </div>
    <div class="chart-container">
      <div class="chart-title">{{ $t('common.historyTrends') }}</div>
      <TrendChart :data="chartData" />
    </div>

    <h5-record-card :records="records">
      <template #leading-content="{ record }">
        <span class="bp-sys">{{ record.systolicPressure }}</span>
        <span class="bp-sep">/</span>
        <span class="bp-dia">{{ record.diastolicPressure }}</span>
        <span class="bp-unit">mmHg</span>
      </template>
      <template #trailing-content="{ record }">
       <span> {{ record.heartRate }} bpm</span>
      </template>
      <template #tag="{ record }">
        {{ getBpLevelText(record.systolicPressure, record.diastolicPressure) }}
      </template>
    </h5-record-card>
  </div>
</template>

<script setup>
import { getRecentCheckupListByCheckType } from '@/api/health/h5';
import H5RecordCard from '@/components/HealthDetail/H5RecordCard';
import TrendChart from '@/components/TrendChart';
import { CHECK_TYPE } from '@/constants/check_type_constants';
import i18n from '@/language';
import useH5Store from '@/store/modules/h5';
import { ArrowDown, Timer } from '@element-plus/icons-vue';

const h5Store = useH5Store()
const records = ref([]);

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
  }]
});

onMounted(() => {
  getRecentCheckupListByCheckType(h5Store.archiveId, CHECK_TYPE.BP).then(res => {
    records.value = res.data

    chartData.labels = records.value.map(item => item.measuredAt);
    chartData.datasets[0].data = records.value.map(item => item.systolicPressure);
    chartData.datasets[1].data = records.value.map(item => item.diastolicPressure);
  })
});

const isCollapsed = ref(true);
const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value;
};

const getBpLevelClass = (systolicPressure, diastolicPressure) => {
  if (systolicPressure >= 180 || diastolicPressure >= 110) {
    return 'bp-level-3';
  } else if (systolicPressure >= 160 || diastolicPressure >= 100) {
    return 'bp-level-2';
  } else if (systolicPressure >= 140 || diastolicPressure >= 90) {
    return 'bp-level-1';
  } else {
    return 'bp-level-normal';
  }
};

const getBpLevelText = (systolicPressure, diastolicPressure) => {
  if (systolicPressure >= 180 || diastolicPressure >= 110) {
    return i18n.global.t('h5.view.bpGrade3');
  } else if (systolicPressure >= 160 || diastolicPressure >= 100) {
    return i18n.global.t('h5.view.bpGrade2');
  } else if (systolicPressure >= 140 || diastolicPressure >= 90) {
    return i18n.global.t('h5.view.bpGrade1');
  } else {
    return i18n.global.t('common.normal');
  }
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

.info-item {
  text-align: center;
}

.info-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 5px;
}
.bp-values {
  display: flex;
  align-items: baseline;
}

.bp-sys, .bp-dia {
  font-size: 18px;
  font-weight: bold;
  color: #303133;
}

.bp-sep {
  font-size: 14px;
  color: #909399;
  margin: 0 4px;
}

.bp-unit {
  font-size: 14px;
  color: #909399;
}

.heart-rate {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #909399;
  font-size: 14px;
}

.bp-level {
  font-size: 14px;
  font-weight: bold;
  color: #303133;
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
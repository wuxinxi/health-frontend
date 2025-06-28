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
          <div class="advice-title">{{ $t('common.measurementSuggestions') }}</div>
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
      <div class="chart-title">{{ $t('common.historyTrends') }}</div>
      <TrendChart :data="chartData" />
    </div>
    
    <div class="records-container">
      <div class="records-title">{{ $t('views.recentList') }}</div>
      <div class="records-cards">
        <div
          class="record-card"
          v-for="(record, index) in records"
          :key="index"
          :class="getBpLevelClass(record.systolicPressure, record.diastolicPressure)"
        >
          <div class="card-main">
            <div class="bp-values">
              <span class="bp-sys">{{ record.systolicPressure }}</span>
              <span class="bp-sep">/</span>
              <span class="bp-dia">{{ record.diastolicPressure }}</span>
              <span class="bp-unit">mmHg</span>
            </div>
            <div class="heart-rate">
              <el-icon><Timer /></el-icon>
              {{ record.heartRate }} bpm
            </div>
          </div>
          <div class="card-footer">
            <span class="measured-at">{{ record.measuredAt }}</span>
            <span class="bp-level">{{ getBpLevelText(record.systolicPressure, record.diastolicPressure) }}</span>
          </div>
          <MarkdownViewer :content="record.aiSuggestion" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { getRecentCheckupListByCheckType } from '@/api/health/h5';
import TrendChart from '@/components/TrendChart';
import { CHECK_TYPE } from '@/constants/check_type_constants';
import i18n from '@/language';
import useH5Store from '@/store/modules/h5';
import { ArrowDown, Position, Timer, Warning } from '@element-plus/icons-vue';
import MarkdownViewer from '@/components/MarkdownViewer'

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

const expandedIndexes = ref([]);
const isAdviceExpanded = (idx) => expandedIndexes.value.includes(idx);
const toggleAdvice = (idx) => {
  if (isAdviceExpanded(idx)) {
    expandedIndexes.value = expandedIndexes.value.filter(i => i !== idx);
  } else {
    expandedIndexes.value.push(idx);
  }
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
    return '三级高血压';
  } else if (systolicPressure >= 160 || diastolicPressure >= 100) {
    return '二级高血压';
  } else if (systolicPressure >= 140 || diastolicPressure >= 90) {
    return '一级高血压';
  } else {
    return '正常血压';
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

.records-cards {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.record-card {
  width: 100%;
  box-sizing: border-box;
  margin: 0 auto;
  padding: 14px 12px;
  border-radius: 10px;
  font-size: 15px;
}

.card-main {
  display: flex;
  justify-content: space-between;
  align-items: center;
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

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
}

.measured-at {
  font-size: 14px;
  color: #909399;
}

.bp-level {
  font-size: 14px;
  font-weight: bold;
  color: #303133;
}

.ai-advice {
  margin-top: 8px;
  background: #f4f8fb;
  color: #409eff;
  border-radius: 8px;
  padding: 8px 12px;
  font-size: 13px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  position: relative;
  word-break: break-all;
}
.advice-text {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  word-break: break-all;
}
.ai-advice.expanded .advice-text {
  -webkit-line-clamp: unset;
  max-height: none;
  overflow: visible;
}
.ai-advice-toggle {
  color: #409eff;
  font-size: 13px;
  margin-top: 4px;
  cursor: pointer;
  user-select: none;
  align-self: flex-end;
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

/* 适配大屏时多列 */
@media (min-width: 600px) {
  .records-cards {
    flex-direction: row;
    flex-wrap: wrap;
    gap: 16px;
  }
  .record-card {
    width: calc(50% - 16px);
    font-size: 16px;
  }
}
@media (min-width: 900px) {
  .record-card {
    width: calc(33.33% - 16px);
  }
}
</style>
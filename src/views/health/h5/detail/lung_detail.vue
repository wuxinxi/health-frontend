<template>
  <div class="lung-detail-container">
    <div class="records-container">
      <div class="records-title">{{ $t('route.lung')}} {{ $t('views.recentList') }}</div>
      <div class="record-list">
        <template v-if="records.length > 0">
          <div class="record-card" v-for="(record, index) in records" :key="index">
            <div class="record-header">
              <span class="header-title">{{ $t('common.checkupTime') }}:</span>
              <span class="header-value">{{ record.measuredAt }}</span>
            </div>
            <div class="record-body">
              <!-- Summary -->
              <div class="summary-section">
                <div class="summary-row">
                  <span class="summary-label">FEV1/{{ $t('views.lung.preValue') }}: </span>
                  <span class="summary-value">{{ calculateRatio(record.fev1, record.fev1PreVal) }}</span>
                </div>
                
                <div class="result-container">
                  <div class="result-label">{{ $t('views.scl90.result') }}:</div>
                  <div class="result-bar-wrapper">
                    <!-- Indicator -->
                     <div class="indicator-wrapper" :style="{ left: getIndicatorPosition(record.resultLevel) }">
                        <div class="indicator-triangle" :style="{ borderTopColor: getResultColor(record.resultLevel) }"></div>
                     </div>
                     <!-- Bars -->
                    <div class="result-bars">
                      <div class="bar-segment severe"></div>
                      <div class="bar-segment moderate"></div>
                      <div class="bar-segment mild"></div>
                      <div class="bar-segment normal"></div>
                    </div>
                    <!-- Labels -->
                    <div class="result-labels">
                      <span>{{ $t('views.lung.severe') }}</span>
                      <span>{{ $t('views.lung.moderate') }}</span>
                      <span>{{ $t('views.lung.lightly') }}</span>
                      <span>{{ $t('common.normal') }}</span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Table -->
              <div class="data-table">
                <div class="table-header">
                   <div class="col-name">{{ $t('index.indicator') }}</div>
                   <div class="col-val">检测值</div>
                   <div class="col-pre">{{ $t('views.lung.preValue') }}</div>
                </div>
                <div class="table-body">
                   <div class="table-row">
                     <div class="col-name">
                       FVC
                       <div class="unit">L</div>
                     </div>
                     <div class="col-val">{{ formatValue(record.fvc) }}</div>
                     <div class="col-pre">{{ formatValue(record.fvcPreVal) }}</div>
                   </div>
                   <div class="table-row">
                     <div class="col-name">
                       PEF
                       <div class="unit">L/s</div>
                     </div>
                     <div class="col-val">{{ formatValue(record.pef) }}</div>
                     <div class="col-pre">{{ formatValue(record.pefPreVal) }}</div>
                   </div>
                   <div class="table-row">
                     <div class="col-name">
                       FEV0.5
                       <div class="unit">L</div>
                     </div>
                     <div class="col-val">{{ formatValue(record.fev05) }}</div>
                     <div class="col-pre">{{ formatValue(record.fev05PreVal) }}</div>
                   </div>
                   <div class="table-row">
                     <div class="col-name">
                       FEV1
                       <div class="unit">L</div>
                     </div>
                     <div class="col-val">{{ formatValue(record.fev1) }}</div>
                     <div class="col-pre">{{ formatValue(record.fev1PreVal) }}</div>
                   </div>
                   <div class="table-row">
                     <div class="col-name">
                       FEV1%
                     </div>
                     <div class="col-val">{{ formatPercentage(record.fev1p) }}</div>
                     <div class="col-pre">{{ formatPercentage(record.fev1pPreVal) }}</div>
                   </div>
                   <div class="table-row">
                     <div class="col-name">
                       FEF25
                       <div class="unit">L/s</div>
                     </div>
                     <div class="col-val">{{ formatValue(record.fef25) }}</div>
                     <div class="col-pre">{{ formatValue(record.fef25PreVal) }}</div>
                   </div>
                   <div class="table-row">
                     <div class="col-name">
                       FEF75
                       <div class="unit">L/s</div>
                     </div>
                     <div class="col-val">{{ formatValue(record.fef75) }}</div>
                     <div class="col-pre">{{ formatValue(record.fef75PreVal) }}</div>
                   </div>
                   <div class="table-row">
                     <div class="col-name">
                       FEF2575
                       <div class="unit">L/s</div>
                     </div>
                     <div class="col-val">{{ formatValue(record.fef275) }}</div>
                     <div class="col-pre">{{ formatValue(record.fef275PreVal) }}</div>
                   </div>
                </div>
              </div>
            
            </div>
          </div>
        </template>
        <template v-else>
          <div class="no-data-message">
            {{ $t('index.noData') }}
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { CHECK_TYPE } from '@/constants/check_type_constants';
import { getRecentCheckupListByCheckType } from '@/api/health/h5';
import useH5Store from '@/store/modules/h5'

const h5Store = useH5Store()
const records = ref([]);

onMounted(() => {
  getRecentCheckupListByCheckType(h5Store.archiveId, CHECK_TYPE.LUNG).then(res => {
    records.value = res.data;
  });
});

const calculateRatio = (val, pre) => {
  if (!val || !pre) return '--';
  return ((val / pre) * 100).toFixed(2) + '%';
};

const formatValue = (val) => {
  if (val === null || val === undefined) return '--';
  return Number(val).toFixed(2);
};

const formatPercentage = (val) => {
  if (val === null || val === undefined) return '--';
  return Number(val).toFixed(0) + '%'; // Screenshot shows FEV1% as 100%, 83%
};

// result_level: 1 正常；2 轻度；3 中度；4 严重
// Bar layout: [Severe (4)] [Moderate (3)] [Mild (2)] [Normal (1)]
// We want to position the indicator. 
// Severe is left-most? Screenshot shows Red on left, Green on right.
// Usually Severe is bad, Normal is good.
// Let's assume:
// 0-25%: Severe (Red)
// 25-50%: Moderate (Orange)
// 50-75%: Mild (Yellow)
// 75-100%: Normal (Green)
// Position centers: 12.5%, 37.5%, 62.5%, 87.5%
const getIndicatorPosition = (level) => {
  switch (level) {
    case 4: return '12.5%';
    case 3: return '37.5%';
    case 2: return '62.5%';
    case 1: return '87.5%';
    default: return '87.5%'; // Default to normal or handle unknown
  }
};

const getResultColor = (level) => {
  switch (level) {
    case 4: return '#F56C6C';
    case 3: return '#E6A23C';
    case 2: return '#FAC858';
    case 1: return '#67C23A';
    default: return '#67C23A';
  }
};
</script>

<style scoped>
.lung-detail-container {
  padding: 15px;
  background-color: #f5f7fa;
  min-height: 100vh;
  font-family: Arial, sans-serif;
}

.records-container {
  margin-bottom: 16px;
}

.records-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 16px;
  text-align: center;
}

.record-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.record-card {
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

.record-header {
  padding: 12px 16px;
  background: linear-gradient(135deg, #f5f7fa 0%, #ffffff 100%);
  border-bottom: 1px solid #ebeef5;
  display: flex;
  align-items: center;
}

.header-title {
  color: #909399;
  font-size: 14px;
  margin-right: 8px;
}

.header-value {
  color: #303133;
  font-size: 14px;
  font-weight: 500;
}

.record-body {
  padding: 16px;
}

.summary-section {
  margin-bottom: 20px;
}

.summary-row {
  margin-bottom: 12px;
  font-size: 16px;
}

.summary-label {
  color: #606266;
}

.summary-value {
  font-weight: bold;
  color: #303133;
}

.result-container {
  display: flex;
  align-items: flex-start;
}

.result-label {
  margin-right: 10px;
  color: #606266;
  font-size: 14px;
  padding-top: 5px; /* Align with bar */
}

.result-bar-wrapper {
  flex: 1;
  position: relative;
  padding-top: 10px; /* Space for indicator */
}

.result-bars {
  display: flex;
  height: 6px;
  border-radius: 3px;
  overflow: hidden;
  margin-bottom: 4px;
}

.bar-segment {
  flex: 1;
}

.bar-segment.severe { background-color: #F56C6C; }
.bar-segment.moderate { background-color: #E6A23C; }
.bar-segment.mild { background-color: #FAC858; }
.bar-segment.normal { background-color: #67C23A; }

.result-labels {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #909399;
}

.result-labels span {
  flex: 1;
  text-align: center;
}

.indicator-wrapper {
  position: absolute;
  top: 2px; /* Position above the bar */
  transform: translateX(-50%);
  /* width: 0; 
  height: 0; */
}

.indicator-triangle {
  width: 0;
  height: 0;
  border-left: 5px solid transparent;
  border-right: 5px solid transparent;
  border-top: 6px solid #F56C6C; /* Dynamic color */
}

.data-table {
  border: 1px solid #EBEEF5;
  border-radius: 8px;
  overflow: hidden;
}

.table-header {
  display: flex;
  background-color: #FAFAFA;
  padding: 10px 0;
  border-bottom: 1px solid #EBEEF5;
  font-weight: bold;
  color: #303133;
  font-size: 14px;
}

.table-row {
  display: flex;
  padding: 12px 0;
  border-bottom: 1px solid #EBEEF5;
  color: #606266;
  font-size: 14px;
  align-items: center;
}

.table-row:last-child {
  border-bottom: none;
}

.col-name, .col-val, .col-pre {
  flex: 1;
  text-align: center;
}

.col-name {
  color: #303133;
  font-weight: 500;
}

.unit {
  font-size: 12px;
  color: #909399;
  font-weight: normal;
}

.more-btn {
  text-align: right;
  color: #606266;
  font-size: 12px;
  margin-top: 10px;
  cursor: pointer;
}

.no-data-message {
  text-align: center;
  color: #909399;
  font-size: 16px;
  margin-top: 20px;
}
</style>

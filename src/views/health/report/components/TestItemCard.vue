<template>
  <div class="test-item-card">
    <div class="card-header">
      <h3 class="test-name">{{ testData.name }}</h3>
      <div class="status-badge" :class="testData.status">
        {{ getStatusText(testData.status) }}
      </div>
    </div>
    
    <div class="card-content">
      <div class="current-values">
        <h4>检测结果</h4>
        <div class="values-grid">
          <template v-if="typeof testData.currentValue === 'object'">
            <div 
              v-for="(value, key) in testData.currentValue" 
              :key="key"
              class="value-item"
            >
              <span class="value-label">{{ getValueLabel(key) }}：</span>
              <span class="value-number">{{ value }}</span>
              <span class="value-unit">{{ getValueUnit(key) }}</span>
            </div>
          </template>
          <template v-else>
            <div class="value-item">
              <span class="value-label">检测值：</span>
              <span class="value-number">{{ testData.currentValue }}</span>
              <span class="value-unit">{{ testData.unit }}</span>
            </div>
          </template>
        </div>
      </div>
      
      <div class="ai-suggestion" v-if="testData.aiSuggestion">
        <h4>AI建议</h4>
        <p>{{ testData.aiSuggestion }}</p>
      </div>
      
      <TrendChart 
        :data="testData.historyData" 
        :type="testData.type"
        :unit="testData.unit"
      />
    </div>
  </div>
</template>

<script setup>
import TrendChart from './TrendChart.vue'

const props = defineProps({
  testData: {
    type: Object,
    required: true
  }
})

const getStatusText = (status) => {
  const statusMap = {
    normal: '正常',
    abnormal: '异常',
    warning: '警告'
  }
  return statusMap[status] || '未知'
}

const getValueLabel = (key) => {
  const labelMap = {
    systolic: '收缩压',
    diastolic: '舒张压',
    heartRate: '心率',
    bloodOxygen: '血氧饱和度',
    temperature: '体温',
    cholesterol: '胆固醇',
    hdl: 'HDL',
    ldl: 'LDL',
    trig: '甘油三酯',
    bs: '血糖'
  }
  return labelMap[key] || key
}

const getValueUnit = (key) => {
  const unitMap = {
    systolic: 'mmHg',
    diastolic: 'mmHg',
    heartRate: '次/分',
    bloodOxygen: '%',
    temperature: '°C',
    cholesterol: 'mmol/L',
    hdl: 'mmol/L',
    ldl: 'mmol/L',
    trig: 'mmol/L',
    bs: 'mmol/L'
  }
  return unitMap[key] || ''
}
</script>

<style scoped>
.test-item-card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
  overflow: hidden;
  page-break-inside: avoid;
}

.card-header {
  background: #667eea;
  color: white;
  padding: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.test-name {
  font-size: 18px;
  font-weight: bold;
  margin: 0;
}

.status-badge {
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
}

.status-badge.normal {
  background: rgba(46, 204, 113, 0.2);
  color: #27ae60;
}

.status-badge.abnormal {
  background: rgba(231, 76, 60, 0.2);
  color: #e74c3c;
}

.card-content {
  padding: 20px;
}

.current-values h4,
.ai-suggestion h4 {
  font-size: 16px;
  font-weight: 600;
  color: #2c3e50;
  margin: 0 0 15px 0;
}

.values-grid {
  display: grid;
  gap: 12px;
}

.value-item {
  display: flex;
  align-items: center;
  padding: 10px;
  background: #f8f9fa;
  border-radius: 6px;
}

.value-label {
  font-size: 14px;
  color: #7f8c8d;
  font-weight: 600;
  min-width: 80px;
  margin-right: 8px;
}

.value-number {
  font-size: 18px;
  font-weight: bold;
  color: #2c3e50;
  margin-right: 4px;
}

.value-unit {
  font-size: 12px;
  color: #95a5a6;
}

.ai-suggestion {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #ecf0f1;
}

.ai-suggestion p {
  margin: 0;
  font-size: 14px;
  color: #2c3e50;
  line-height: 1.6;
}

</style> 
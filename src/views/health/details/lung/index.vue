<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <el-card class="box-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <span class="header-title">{{ $t('route.lung') }}</span>
        </div>
      </template>
      <div class="category-container">
        <!-- 结果等级展示 -->
        <div class="category-section" v-if="resultLevel">
          <div class="category-title">{{ $t('common.status') }} (FEV1/{{ $t('views.lung.preValue') }})</div>
          <div class="result-level-container">
             <div class="result-bar-wrapper">
                <!-- Indicator -->
                 <div class="indicator-wrapper" :style="{ left: getIndicatorPosition(fev1Ratio) }">
                    <div class="indicator-value" :style="{ color: getResultColorByRatio(fev1Ratio) }">{{ fev1Ratio }}%</div>
                    <div class="indicator-triangle" :style="{ borderTopColor: getResultColorByRatio(fev1Ratio) }"></div>
                 </div>
                 <!-- Bars -->
                <div class="result-bars">
                  <div class="bar-segment severe" style="flex: 30"></div>
                  <div class="bar-segment moderate" style="flex: 20"></div>
                  <div class="bar-segment mild" style="flex: 30"></div>
                  <div class="bar-segment normal" style="flex: 20"></div>
                </div>
                <!-- Labels -->
                <div class="result-labels">
                  <span style="flex: 30">{{ $t('views.lung.severe') }} (&lt;30%)</span>
                  <span style="flex: 20">{{ $t('views.lung.moderate') }} (30-49%)</span>
                  <span style="flex: 30">{{ $t('views.lung.lightly') }} (50-79%)</span>
                  <span style="flex: 20">{{ $t('common.normal') }} (≥80%)</span>
                </div>
              </div>
             <div class="result-text-status">
               <span class="label">{{ $t('views.scl90.result') }}：</span>
               <el-tag :type="getResultType(resultLevel)" effect="dark">
                 {{ getResultLabel(resultLevel) }}
               </el-tag>
             </div>
             <span class="result-message" v-if="resultMessage">{{ resultMessage }}</span>
          </div>
        </div>

        <!-- 指标列表 -->
        <div class="category-section">
          <div class="category-title">{{ $t('views.urine.regularIndicators') }}</div>
          <div class="indicators-grid">
            <div v-for="item in lungIndicators" :key="item.key" class="indicator-card">
              <div class="indicator-header">
                <span class="indicator-name">{{ item.name }} <span class="unit" v-if="item.unit">({{ item.unit }})</span></span>
              </div>
              <div class="indicator-body">
                <div class="value-row">
                  <span class="label">{{ $t('views.lung.checkValue') }}:</span>
                  <span class="value" :class="getHighlightClass(item.value, item.preValue)">
                    {{ formatValue(item.value) }}
                    <i :class="getTrendIcon(item.value, item.preValue)"></i>
                  </span>
                </div>
                <div class="value-row">
                  <span class="label">{{ $t('views.lung.preValue') }}:</span>
                  <span class="pre-value">{{ formatValue(item.preValue) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </el-card>

    <!-- 趋势图 -->
    <TrendCard :chart-data="chartData" default-type="line" />

    <!-- AI 建议 -->
    <AiSuggestionCard :evaluation="aiEvaluation" :suggestions="suggestions" />
  </BaseLayout>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { CHECK_TYPE } from '@/constants/check_type_constants'
import { useHealthContext } from '@/composables/useHealthContext'
import { useRoute } from 'vue-router'
import { getArchiveById } from "@/api/health/archive"
import { getInfoByCheckupId, getListByLatest } from "@/api/health/lung"
import AiSuggestionCard from '@/components/HealthDetail/AiSuggestionCard.vue'
import BaseLayout from '@/components/HealthDetail/BaseLayout.vue'
import TrendCard from '@/components/HealthDetail/TrendCard.vue'
import i18n from '@/language'

const route = useRoute()

const userInfo = ref({})
const checkTime = ref('')
const resultLevel = ref(null)
const resultMessage = ref('')
const fev1Ratio = ref(0)

const aiEvaluation = ref('')
const suggestions = ref([]) 

const lungIndicators = ref([
  { key: 'fvc', name: 'FVC', unit: 'L', value: null, preValue: null },
  { key: 'pef', name: 'PEF', unit: 'L/s', value: null, preValue: null },
  { key: 'fev05', name: 'FEV0.5', unit: 'L', value: null, preValue: null },
  { key: 'fev1', name: 'FEV1', unit: 'L', value: null, preValue: null },
  { key: 'fev1p', name: 'FEV1%', unit: '%', value: null, preValue: null },
  { key: 'fef25', name: 'FEF25', unit: 'L/s', value: null, preValue: null },
  { key: 'fef75', name: 'FEF75', unit: 'L/s', value: null, preValue: null },
  { key: 'fef275', name: 'FEF2575', unit: 'L/s', value: null, preValue: null },
])
 
 // 注册 AI 上下文
 useHealthContext(computed(() => {
   if (!userInfo.value.id || !lungIndicators.value[0].value) return null
   return {
     type: CHECK_TYPE.LUNG,
     typeName: i18n.global.t('route.lung'),
     residentId: userInfo.value.id,
     residentName: userInfo.value.name,
     checkTime: checkTime.value,
     data: lungIndicators.value.map(item => ({ name: item.name, value: item.value, unit: item.unit }))
   }
 }))

// 趋势图数据
const chartData = reactive({
  labels: [],
  datasets: [{
    label: 'FEV1',
    data: [],
    borderColor: '#409EFF',
    backgroundColor: 'rgba(64, 158, 255, 0.2)',
    fill: true
  }]
})

onMounted(() => {
  const stateMeta = route.query
  const checkupId = route.params.id
  if (stateMeta && stateMeta.ARCHIVE) {
    const archiveId = atob(stateMeta.ARCHIVE)
    getArchiveInfo(archiveId)
    const query = { archiveId: archiveId }
    getLungListByLatest(query)
  }
  
  getLungInfo(checkupId)
})

function getArchiveInfo(archiveId) {
  getArchiveById(archiveId).then((response) => {
    userInfo.value = response.data
  })
}

function getLungInfo(checkupId) {
  getInfoByCheckupId(checkupId).then((response) => {
    const data = response.data
    checkTime.value = data.measuredAt
    aiEvaluation.value = data.aiSuggestion
    resultLevel.value = data.resultLevel
    resultMessage.value = data.resultMessage
    
    // 计算 FEV1/预计值 比例
    if (data.fev1 && data.fev1PreVal) {
      fev1Ratio.value = Number(((data.fev1 / data.fev1PreVal) * 100).toFixed(2))
    } else {
      fev1Ratio.value = 0
    }

    // 更新指标数据
    lungIndicators.value = lungIndicators.value.map(indicator => {
      return {
        ...indicator,
        value: data[indicator.key],
        preValue: data[indicator.key + 'PreVal'] 
      };
    })
  })
}

function getLungListByLatest(query) {
  getListByLatest(query).then((response) => {
    const list = response.rows || response.data 
    const sortedList = list.sort((a, b) => new Date(a.measuredAt) - new Date(b.measuredAt))
    
    chartData.labels = sortedList.map(item => item.measuredAt)
    chartData.datasets[0].data = sortedList.map(item => item.fev1)
  })
}

const formatValue = (val) => {
  if (val === null || val === undefined) return '--';
  return Number(val).toFixed(2);
};

const getResultLabel = (level) => {
  // 结果等级：1 正常；2 轻度；3 中度；4 严重
  const map = {
    1: i18n.global.t('common.normal'),
    2: i18n.global.t('views.lung.lightly'),
    3: i18n.global.t('views.lung.moderate'),
    4: i18n.global.t('views.lung.severe')
  }
  return map[level] || i18n.global.t('dicts.未知')
}

const getResultType = (level) => {
  const map = {
    1: 'success',
    2: 'warning',
    3: 'warning', 
    4: 'danger'
  }
  return map[level] || 'info'
}

const getHighlightClass = (val, preVal) => {
  if (val === null || preVal === null) return '';
  if (val < preVal) return 'status-low';
  if (val > preVal) return 'status-high';
  return 'status-normal';
}

const getTrendIcon = (val, preVal) => {
  if (val === null || preVal === null) return '';
  if (val < preVal) return 'el-icon-bottom'; 
  if (val > preVal) return 'el-icon-top';
  return '';
}

const getIndicatorPosition = (ratio) => {
  // 范围映射：
  // 0-30% (Severe) -> 0-30% width
  // 30-50% (Moderate) -> 30-50% width
  // 50-80% (Mild) -> 50-80% width
  // 80-100%+ (Normal) -> 80-100% width
  
  // 实际上为了显示效果，我们假设总条长度代表 0-120% (或者 0-100%，如果超过100就顶格)
  // 按照 flex 比例：30:20:30:20 -> 总份数 100
  // 0-30: Severe (30份) -> 对应 0-30% 真实值
  // 30-50: Moderate (20份) -> 对应 30-49% 真实值
  // 50-80: Mild (30份) -> 对应 50-79% 真实值
  // 80-100: Normal (20份) -> 对应 >=80% 真实值
  
  // 简化逻辑：直接用 ratio 作为百分比位置，最大限制在 100%
  let pos = ratio;
  if (pos < 0) pos = 0;
  if (pos > 100) pos = 100;
  return pos + '%';
};

const getResultColorByRatio = (ratio) => {
  if (ratio < 30) return '#F56C6C'; // Severe
  if (ratio < 50) return '#E6A23C'; // Moderate
  if (ratio < 80) return '#FAC858'; // Mild
  return '#67C23A'; // Normal (>= 80)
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

<style scoped lang="scss">
.box-card {
  margin-bottom: 20px;
  border: 1px solid #f1f5f9;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.03);
    :deep(.el-card__header) {
      padding: 16px 20px;
      border-bottom: 1px solid #f1f5f9;
    
      .header-title {
        font-size: 16px; 
        font-weight: 700;
        color: #1e293b;
        display: flex;
        align-items: center;

        &::before {
          content: '';
          width: 3px;
          height: 16px;
          background: #2b7de9;
          border-radius: 2px;
          margin-right: 10px;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
    }
  }
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 16px;
  font-weight: bold;
  color: #303133;
}

.el-card {
  margin-bottom: 15px;
}

.category-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.category-section {
  border-bottom: 1px solid #ebeef5;
  padding-bottom: 20px;
}

.category-section:last-child {
  border-bottom: none;
}

.category-title {
  font-size: 16px;
  font-weight: bold;
  color: #409EFF;
  margin-bottom: 15px;
  padding-left: 10px;
  border-left: 3px solid #409EFF;
}

.result-level-container {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 15px;
}

.result-message {
  color: #606266;
  font-size: 14px;
}

.indicators-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 15px;
}

.indicator-card {
  background-color: #f9f9f9;
  border-radius: 8px;
  padding: 15px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05);
  transition: transform 0.3s, box-shadow 0.3s;
}

.indicator-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.indicator-header {
  margin-bottom: 12px;
  border-bottom: 1px solid #ebeef5;
  padding-bottom: 8px;
}

.indicator-name {
  font-size: 15px;
  font-weight: bold;
  color: #303133;
}

.unit {
  font-size: 12px;
  color: #909399;
  font-weight: normal;
}

.indicator-body {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.value-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.label {
  color: #909399;
  font-size: 13px;
}

.value {
  font-size: 16px;
  font-weight: bold;
}

.pre-value {
  font-size: 14px;
  color: #606266;
}

.status-normal {
  color: #67c23a; 
}

.status-low {
  color: #e6a23c; 
}

.status-high {
  color: #409eff; 
}

.el-icon-bottom::before {
  content: "↓";
  margin-left: 4px;
}

.el-icon-top::before {
  content: "↑";
  margin-left: 4px;
}

/* Result Bar Styles */
.result-bar-wrapper {
  width: 100%;
  max-width: 500px;
  position: relative;
  padding-top: 15px; /* Space for indicator */
}

.result-bars {
  display: flex;
  height: 12px;
  border-radius: 6px;
  overflow: hidden;
  margin-bottom: 8px;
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
  top: -15px; /* Position above the bar */
  transform: translateX(-50%);
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.indicator-triangle {
  width: 0;
  height: 0;
  border-left: 6px solid transparent;
  border-right: 6px solid transparent;
  border-top: 8px solid #F56C6C; /* Dynamic color */
}

.indicator-value {
  font-size: 12px;
  font-weight: bold;
  white-space: nowrap;
  margin-bottom: 2px;
}
</style>

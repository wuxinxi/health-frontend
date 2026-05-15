<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <el-card class="box-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <span class="header-title">{{ $t('views.urine.title') }}</span>
        </div>
      </template>
      <div class="category-container">
        <div class="category-section">
          <div>
            <div class="category-title">{{ $t('views.urine.specificGravity') }}（sg）</div>
            <el-progress :percentage="getSgPercent(sgValue)" :format="() => sgValue" :status="getSgStatus(sgValue)"
              style="width: 300px;" />
            <span>{{ sgValue }}</span>
            <i :class="getSgIcon(sgValue)"></i>
            <div style="margin-top: 8px; color: #909399;">{{ $t('common.referenceRange') }}：1.003-1.030</div>
          </div>
          <div>
            <div class="category-title">pH</div>
            <el-progress :percentage="getPhPercent(phValue)" :format="() => phValue" :status="getPhStatus(phValue)"
              style="width: 300px;" />
            <span>{{ phValue }}</span>
            <i :class="getPhIcon(phValue)"></i>
            <div style="margin-top: 8px; color: #909399;">{{ $t('common.referenceRange') }}：4.6-8.0</div>
          </div>
        </div>
        <!-- 尿胆原（uro）特殊展示 -->
        <div class="category-section">
          <div class="category-title">{{ $t('views.urine.urobilinogen') }}（uro）</div>
          <div class="indicator-card">
            <span class="indicator-name">{{ $t('views.urine.urobilinogen') }}</span>
            <span class="indicator-value">{{ uroValue }}</span>
          </div>
        </div>
        <!-- 其余全部阴性/阳性卡片 -->
        <div class="category-section">
          <div class="category-title">{{ $t('views.urine.regularIndicators') }}</div>
          <div class="indicators-grid">
            <div v-for="item in urineIndicators" :key="item.key" class="indicator-card">
              <div class="indicator-header">
                <span class="indicator-name">{{ item.name }}</span>
                <span class="indicator-value" :class="getStatusClass(item.value)">{{ item.value }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </el-card>

    <ReferenceRangeCard :reference-data="urineReferenceData" :measurement-advice="measurementAdvice" />

    <TrendCard :chart-data="chartData" default-type="bar" />

    <AiSuggestionCard :evaluation="aiEvaluation" :suggestions="suggestions" />
  </BaseLayout>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { CHECK_TYPE } from '@/constants/check_type_constants'
import { useHealthContext } from '@/composables/useHealthContext'
import { getArchiveById } from "@/api/health/archive"
import { getInfoByCheckupId, getListByLatest } from "@/api/health/urine"
import AiSuggestionCard from '@/components/HealthDetail/AiSuggestionCard.vue'
import BaseLayout from '@/components/HealthDetail/BaseLayout.vue'
import ReferenceRangeCard from '@/components/HealthDetail/ReferenceRangeCard.vue'
import TrendCard from '@/components/HealthDetail/TrendCard.vue'
import { urineReferenceData } from '@/config/indicatorRanges'
import i18n from '@/language'
import { useRoute } from 'vue-router'
const route = useRoute()

const userInfo = ref({})
const checkTime = ref('2024-06-01 10:00')

const aiEvaluation = ref('')
const suggestions = ref([
  i18n.global.t('views.urine.suggestion1'),
  i18n.global.t('views.urine.suggestion2'),
  i18n.global.t('views.urine.suggestion3'),
  i18n.global.t('views.urine.suggestion4')
])

const measurementAdvice = ref(i18n.global.t('views.urine.measurementAdvice'))

const urineIndicators = ref([
  { key: 'bil', name: i18n.global.t('views.urine.bilirubin'), value: '', key: 'bil' },
  { key: 'bld', name: i18n.global.t('views.urine.occultBlood'), value: '', key: 'bld' },
  { key: 'glu', name: i18n.global.t('views.urine.glucose'), value: '', key: 'glu' },
  { key: 'ket', name: i18n.global.t('views.urine.ket'), value: '', key: 'ket' },
  { key: 'leu', name: i18n.global.t('views.urine.leukocytes'), value: '', key: 'leu' },
  { key: 'nit', name: i18n.global.t('views.urine.nitrite'), value: '', key: 'nit' },
  { key: 'pro', name: i18n.global.t('views.urine.protein'), value: '', key: 'pro' },
  { key: 'vc', name: i18n.global.t('views.urine.vitaminC'), value: '', key: 'vc' }
])
 
 // 注册 AI 上下文
 useHealthContext(computed(() => {
   if (!userInfo.value.id || !sgValue.value) return null
   const baseData = [
     { name: i18n.global.t('views.urine.specificGravity'), value: sgValue.value, unit: '' },
     { name: i18n.global.t('views.urine.ph'), value: phValue.value, unit: '' },
     { name: i18n.global.t('views.urine.urobilinogen'), value: uroValue.value, unit: '' }
   ]
   const otherData = urineIndicators.value.map(item => ({ name: item.name, value: item.value, unit: '' }))
   return {
     type: CHECK_TYPE.UE,
     typeName: i18n.global.t('views.urine.title'),
     residentId: userInfo.value.id,
     residentName: userInfo.value.name,
     checkTime: checkTime.value,
     data: [...baseData, ...otherData]
   }
 }))


// 趋势图数据
const chartData = reactive({
  labels: [],
  datasets: [{
    label: i18n.global.t('views.urine.specificGravity'),
    data: [],
    borderColor: '#FF6384'
  }, {
    label: i18n.global.t('views.urine.ph'),
    data: [],
    borderColor: '#36A2EB'
  }]
})

const sgValue = ref(0)
const phValue = ref(0)
const uroValue = ref('')

function getSgPercent(sg) {
  // sg 正常范围 1.003-1.030
  const min = 1.003, max = 1.030
  let percent = ((sg - min) / (max - min)) * 100
  percent = Math.max(0, Math.min(100, percent))
  return percent.toFixed(0)
}

function getStatusClass(val) {
  if (val.includes('阳性(+)')) return 'status-high'
  if (val.includes('阴性(-)')) return 'status-normal'
  return 'status-unknown'
}


onMounted(() => {
  const stateMeta = route.query
  const checkupId = route.params.id
  const archiveId = atob(stateMeta.ARCHIVE)
  getArchiveInfo(archiveId)
  getUrineInfo(checkupId)
  const query = { archiveId: archiveId }
  getUrineListByLatest(query)
})

function getArchiveInfo(archiveId) {
  getArchiveById(archiveId).then((response) => {
    userInfo.value = response.data
  })
}

function getUrineInfo(checkupId) {
  getInfoByCheckupId(checkupId).then((response) => {
    const urineInfo = response.data
    checkTime.value = urineInfo.measuredAt
    aiEvaluation.value = urineInfo.aiSuggestion

    sgValue.value = urineInfo.sg
    phValue.value = urineInfo.ph
    uroValue.value = urineInfo.uro
    // 更新尿常规指标，过滤掉空值
    urineIndicators.value = urineIndicators.value.filter(indicator => {
      // 只保留有值的指标
      return urineInfo[indicator.key] !== null && urineInfo[indicator.key] !== undefined;
    }).map(indicator => {
      return {
        ...indicator,
        value: urineInfo[indicator.key]
      };
    })
  })
}

function getUrineListByLatest(query) {
  getListByLatest(query).then((response) => {
    const urineList = response.rows
    chartData.labels = urineList.map(item => item.measuredAt)
    chartData.datasets[0].data = urineList.map(item => item.sg)
    chartData.datasets[1].data = urineList.map(item => item.ph)
  })
}

const getSgStatus = (sgValue) => {
  if (sgValue >= 1.003 && sgValue <= 1.030) {
    return 'success';
  } else {
    return 'exception';
  }
};

const getSgIcon = (sgValue) => {
  if (sgValue >= 1.003 && sgValue <= 1.030) {
    return 'el-icon-success';
  } else {
    return 'el-icon-warning';
  }
};

const getPhPercent = (phValue) => {
  return ((phValue - 4.6) / (8.0 - 4.6)) * 100;
};

const getPhStatus = (phValue) => {
  if (phValue >= 4.6 && phValue <= 8.0) {
    return 'success';
  } else {
    return 'exception';
  }
};

const getPhIcon = (phValue) => {
  if (phValue >= 4.6 && phValue <= 8.0) {
    return 'el-icon-success';
  } else {
    return 'el-icon-warning';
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

.text-center {
  text-align: center;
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
}

.category-section:last-child {
  border-bottom: none;
}

.category-section:first-child {
  display: flex;
  flex-wrap: wrap;
  gap: 20px
}

.category-title {
  font-size: 16px;
  font-weight: bold;
  color: #409EFF;
  margin-bottom: 15px;
  padding-left: 10px;
  border-left: 3px solid #409EFF;
}

.indicators-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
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
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.indicator-name {
  font-size: 14px;
  font-weight: bold;
  color: #606266;
}

.indicator-value {
  font-size: 18px;
  font-weight: bold;
}

.status-normal {
  color: #67c23a;
}

.status-high {
  color: #f56c6c;
}

.status-unknown {
  color: #909399;
}
</style>
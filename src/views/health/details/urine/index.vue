<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <el-card class="box-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <span class="card-title">{{ $t('views.urine.title') }}</span>
        </div>
      </template>
      <div class="category-container">
        <div class="category-section">
          <div >
          <div class="category-title">{{ $t('views.urine.specificGravity') }}（sg）</div>
          <el-progress :percentage="getSgPercent(sgValue)" :format="() => sgValue" :status="getSgStatus(sgValue)"
            style="width: 300px;" />
          <span>{{ sgValue }}</span>
          <i :class="getSgIcon(sgValue)"></i>
          <div style="margin-top: 8px; color: #909399;">{{ $t('common.referenceRange') }}：1.003-1.030</div>
        </div>
        <div >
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

    <ReferenceRangeCard
      :reference-data="referenceData"
      :measurement-advice="measurementAdvice" />

      <TrendCard :chart-data="chartData" default-type="bar"/>

    <AiSuggestionCard :evaluation="aiEvaluation" :suggestions="suggestions" />
  </BaseLayout>
</template>

<script setup>
import { getArchiveById } from "@/api/health/archive"
import { getInfoByCheckupId, getListByLatest } from "@/api/health/urine"
import AiSuggestionCard from '@/components/HealthDetail/AiSuggestionCard.vue'
import BaseLayout from '@/components/HealthDetail/BaseLayout.vue'
import ReferenceRangeCard from '@/components/HealthDetail/ReferenceRangeCard.vue'
import TrendCard from '@/components/HealthDetail/TrendCard.vue'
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

const referenceData = ref([
  {
    index: i18n.global.t('views.urine.bilirubin'),
    low: '-',
    normal: i18n.global.t('views.urine.negative'),
    high: i18n.global.t('views.urine.positive'),
    description: i18n.global.t('views.urine.bilirubinDescription')
  },
  {
    index: i18n.global.t('views.urine.occultBlood'),
    low: '-',
    normal: i18n.global.t('views.urine.negative'),
    high: i18n.global.t('views.urine.positive'),
    description: i18n.global.t('views.urine.occultBloodDescription')
  },
  {
    index: i18n.global.t('views.urine.glucose'),
    low: '-',
    normal: i18n.global.t('views.urine.negative'),
    high: i18n.global.t('views.urine.positive'),
    description: i18n.global.t('views.urine.glucoseDescription')
  },
  {
    index: i18n.global.t('views.urine.leukocytes'),
    low: '-',
    normal: i18n.global.t('views.urine.negative'),
    high: i18n.global.t('views.urine.positive'),
    description: i18n.global.t('views.urine.leukocytesDescription')
  },
  {
    index: i18n.global.t('views.urine.nitrite'),
    low: '-',
    normal: i18n.global.t('views.urine.negative'),
    high: i18n.global.t('views.urine.positive'),
    description: i18n.global.t('views.urine.nitriteDescription')
  },
  {
    index: i18n.global.t('views.urine.ph'),
    low: '< 4.6',
    normal: '4.6-8.0',
    high: '> 8.0',
    description: i18n.global.t('views.urine.phDescription')
  },
  {
    index: i18n.global.t('views.urine.protein'),
    low: '-',
    normal: i18n.global.t('views.urine.negative'),
    high: i18n.global.t('views.urine.positive'),
    description: i18n.global.t('views.urine.proteinDescription')
  },
  {
    index: i18n.global.t('views.urine.specificGravity'),
    low: '< 1.003',
    normal: '1.003-1.030',
    high: '> 1.030',
    description: i18n.global.t('views.urine.specificGravityDescription')
  },
  {
    index: i18n.global.t('views.urine.urobilinogen'),
    low: '-',
    normal: '-',
    high: '-',
    description: i18n.global.t('views.urine.urobilinogenDescription')
  },
  {
    index: i18n.global.t('views.urine.vitaminC'),
    low: '-',
    normal: i18n.global.t('views.urine.negative'),
    high: i18n.global.t('views.urine.positive'),
    description: i18n.global.t('views.urine.vitaminCDescription')
  }
])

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

<style scoped>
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
  padding-bottom: 20px;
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
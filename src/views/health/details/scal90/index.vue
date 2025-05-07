<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <!-- SCL-90 specific content will go here -->
    <el-card header="SCL-90 症状自评摘要">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="总分">{{ indicators[0].value }}</el-descriptions-item>
        <el-descriptions-item label="总均分">{{ indicators[1].value }}</el-descriptions-item>
        <el-descriptions-item label="阳性项目数">{{ indicators[2].value }}</el-descriptions-item>
        <el-descriptions-item label="阳性项目均分">{{ indicators[3].value }}</el-descriptions-item>
        <el-descriptions-item label="阴性项目数">{{ indicators[4].value }}</el-descriptions-item>
        <el-descriptions-item label="结果">{{ indicators[5].value }}</el-descriptions-item>
      </el-descriptions>
    </el-card>

    <el-card header="结果剖析图">
      <div ref="radarChart" style="width: 100%; height: 400px;"></div>
    </el-card>

    <el-card header="因子得分">
      <el-table :data="factorScores" style="width: 100%">
        <el-table-column prop="factor" label="因子" />
        <el-table-column prop="originalScore" label="原始分" />
        <el-table-column prop="referenceValue" label="参考值" />
        <el-table-column prop="factorScore" label="因子分" />
      </el-table>
    </el-card>



    <AiSuggestionCard
      :evaluation="aiEvaluation"
      :suggestions="suggestions" />
  </BaseLayout>
</template>

<script setup name="MedicalScal90Detail">
import { onMounted, ref, nextTick } from 'vue' // Import nextTick
import * as echarts from 'echarts' // Import echarts
import BaseLayout from '@/components/HealthDetail/BaseLayout.vue'

import AiSuggestionCard from '@/components/HealthDetail/AiSuggestionCard.vue'
import { getArchiveById } from "@/api/health/archive";
import { getScal90ByCheckupId, listScal90ByLatest } from "@/api/health/scal90"; 

import { useRoute } from 'vue-router'
const route = useRoute()

// 用户信息数据
const userInfo = ref({
  avatar: 'https://placeholder.co/100',
  name: '',
  gender: -1,
  birthday: null,
  selfPhone: '',
  address: ''
})

const checkTime = ref('')

// 主要指标数据 - SCL-90
const indicators = ref([
  { name: '总分', value: 0, unit: '', status: '未知' },
  { name: '总均分', value: 0, unit: '', status: '未知' },
  { name: '阳性项目数', value: 0, unit: '', status: '未知' },
  { name: '阳性项目均分', value: 0, unit: '', status: '未知' },
  { name: '阴性项目数', value: 0, unit: '', status: '未知' },
  { name: '结果', value: '', unit: '', status: '未知' }
])

// 因子得分数据
const factorScores = ref([
  { factor: '躯体化', originalScore: 0, referenceValue: 1.85, factorScore: 0 },
  { factor: '强迫症状', originalScore: 0, referenceValue: 2.2, factorScore: 0 },
  { factor: '人际关系敏感', originalScore: 0, referenceValue: 2.16, factorScore: 0 },
  { factor: '抑郁', originalScore: 0, referenceValue: 2.09, factorScore: 0 },
  { factor: '焦虑', originalScore: 0, referenceValue: 1.82, factorScore: 0 },
  { factor: '敌对', originalScore: 0, referenceValue: 2.04, factorScore: 0 },
  { factor: '恐怖', originalScore: 0, referenceValue: 1.64, factorScore: 0 },
  { factor: '偏执', originalScore: 0, referenceValue: 2.0, factorScore: 0 },
  { factor: '精神病性', originalScore: 0, referenceValue: 1.71, factorScore: 0 },
  { factor: '其他', originalScore: 0, referenceValue: 2.27, factorScore: 0 },
]);



// AI 建议
const aiEvaluation = ref('')
const suggestions = ref([
  '如有持续不适，建议寻求专业心理咨询师的帮助。',
  '尝试进行放松训练，如冥想、深呼吸等。',
  '保持积极的社交活动，与亲友分享感受。'
])

const radarChart = ref(null) // Ref for the radar chart DOM element
let radarChartInstance = null // To store ECharts instance

onMounted(() => {
  const stateMeta = route.query
  const checkupId = route.params.id
  const archiveId = atob(stateMeta.ARCHIVE)
  getArchiveInfo(archiveId)
  getScal90Info(checkupId)
  // TODO: Fetch SCL-90 list for trend chart if needed
  // const query = {archiveId: archiveId}
  // getScal90ListByLatest(query)
})

function getArchiveInfo(archiveId) {
  getArchiveById(archiveId).then((response) => {
    userInfo.value = response.data
  })
}

function getScal90Info(checkupId) {
  getScal90ByCheckupId(checkupId).then((response) => {
    const scal90Info = response.data;
    checkTime.value = scal90Info.ai_suggestion_time || new Date(scal90Info.create_time).toLocaleString(); // Use ai_suggestion_time or a fallback
    aiEvaluation.value = scal90Info.ai_suggestion;

    // 更新主要指标
    indicators.value[0].value = scal90Info.total_score;
    indicators.value[1].value = scal90Info.total_ave_score;
    indicators.value[2].value = scal90Info.pos_count;
    indicators.value[3].value = scal90Info.pos_ave_score;
    indicators.value[4].value = scal90Info.neg_count;
    indicators.value[5].value = scal90Info.result;

    // 更新因子得分
    factorScores.value[0].originalScore = scal90Info.qutihua_ysf;
    factorScores.value[0].factorScore = scal90Info.qutihua_yzf;
    factorScores.value[1].originalScore = scal90Info.qiangpozheng_ysf;
    factorScores.value[1].factorScore = scal90Info.qiangpozheng_yzf;
    factorScores.value[2].originalScore = scal90Info.renjiguanxi_ysf;
    factorScores.value[2].factorScore = scal90Info.renjiguanxi_yzf;
    factorScores.value[3].originalScore = scal90Info.yiyu_ysf;
    factorScores.value[3].factorScore = scal90Info.yiyu_yzf;
    factorScores.value[4].originalScore = scal90Info.jiaolv_ysf;
    factorScores.value[4].factorScore = scal90Info.jiaolv_yzf;
    factorScores.value[5].originalScore = scal90Info.didui_ysf;
    factorScores.value[5].factorScore = scal90Info.didui_yzf;
    factorScores.value[6].originalScore = scal90Info.kongbu_ysf;
    factorScores.value[6].factorScore = scal90Info.kongbu_yzf;
    factorScores.value[7].originalScore = scal90Info.pianzhi_ysf;
    factorScores.value[7].factorScore = scal90Info.pianzhi_yzf;
    factorScores.value[8].originalScore = scal90Info.jingshenbing_ysf;
    factorScores.value[8].factorScore = scal90Info.jingshenbing_yzf;
    factorScores.value[9].originalScore = scal90Info.qt_ysf;
    factorScores.value[9].factorScore = scal90Info.qt_yzf;

    // Ensure DOM is updated before initializing chart
    nextTick(() => {
      initRadarChart();
    });
  }).catch(error => {
    console.error("Failed to fetch SCL-90 data:", error);
    // Fallback to placeholder data or show error message
    checkTime.value = new Date().toLocaleString();
    aiEvaluation.value = "无法加载SCL-90数据，请稍后再试。";
    // Optionally clear or set indicators and factorScores to default/error states
    // Ensure DOM is updated before initializing chart with mock data on error
    nextTick(() => {
      initRadarChart(); // Initialize with mock data
    });
  });
}

// TODO: Implement if trend chart is needed
// function getScal90ListByLatest(query) {
//   listScal90ByLatest(query).then((response) => {
//     const scal90List = response.rows;
//     // Populate chartData if a trend chart component is added
//   });
// }

function initRadarChart() {
  console.log('Attempting to initialize radar chart...');
  if (radarChart.value) {
    console.log('Radar chart DOM element found:', radarChart.value);
    radarChartInstance = echarts.init(radarChart.value);
    // Mock data for radar chart
    const mockIndicator = [
      { name: '躯体化', max: 5 },
      { name: '强迫症状', max: 5 },
      { name: '人际关系敏感', max: 5 },
      { name: '抑郁', max: 5 },
      { name: '焦虑', max: 5 },
      { name: '敌对', max: 5 },
      { name: '恐怖', max: 5 },
      { name: '偏执', max: 5 },
      { name: '精神病性', max: 5 },
      { name: '其他', max: 5 }
    ];
    const mockDataValue = [4, 3, 5, 2, 4, 3, 2, 5, 1, 4];

    const option = {
      tooltip: {
        trigger: 'item'
      },
      legend: {
        data: ['因子分']
      },
      radar: {
        indicator: mockIndicator, // Using mock indicator
        shape: 'circle',
        splitNumber: 5,
        axisName: {
          color: 'rgb(0,0,0)',
           fontSize: 12,
        },
        splitLine: {
          lineStyle: {
            color: [
              'rgba(200, 200, 200, 0.2)',
              'rgba(200, 200, 200, 0.4)',
              'rgba(200, 200, 200, 0.6)',
              'rgba(200, 200, 200, 0.8)',
              'rgba(200, 200, 200, 1)'
            ].reverse()
          }
        },
        splitArea: {
          show: false
        },
        axisLine: {
          lineStyle: {
            color: 'rgba(150, 150, 150, 0.5)'
          }
        }
      },
      series: [
        {
          name: 'SCL-90 因子得分',
          type: 'radar',
          data: [
            {
              value: mockDataValue, // Using mock data value
              name: '因子分',
              areaStyle: {
                color: 'rgba(0, 137, 255, 0.6)'
              }
            }
          ]
        }
      ]
    };
    radarChartInstance.setOption(option);
    console.log('Radar chart initialized and option set.');
  } else {
    console.error("Radar chart DOM element not found");
  }
}

// Resize chart on window resize
window.addEventListener('resize', () => {
  if (radarChartInstance) {
    radarChartInstance.resize();
  }
});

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
.el-card {
  margin-bottom: 15px;
}
</style>
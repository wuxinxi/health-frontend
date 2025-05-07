<template>
  <BaseLayout :check-time="checkTime" :user-info="userInfo">
    <!-- SCL-90 specific content will go here -->
    <el-card header="SCL-90 症状自评">
      <el-descriptions :column="2" border>
        <el-descriptions-item :label="indicators[0].name">{{ indicators[0].value }}{{ indicators[0].unit && ' ' + indicators[0].unit }}</el-descriptions-item>
        <el-descriptions-item :label="indicators[1].name">{{ indicators[1].value }}{{ indicators[1].unit && ' ' + indicators[1].unit }}</el-descriptions-item>
        <el-descriptions-item :label="indicators[2].name">{{ indicators[2].value }}{{ indicators[2].unit && ' ' + indicators[2].unit }}</el-descriptions-item>
        <el-descriptions-item :label="indicators[3].name">{{ indicators[3].value }}{{ indicators[3].unit && ' ' + indicators[3].unit }}</el-descriptions-item>
        <el-descriptions-item :label="indicators[4].name">{{ indicators[4].value }}{{ indicators[4].unit && ' ' + indicators[4].unit }}</el-descriptions-item>
        <el-descriptions-item :label="indicators[5].name">{{ indicators[5].value }}{{ indicators[5].unit && ' ' + indicators[5].unit }}</el-descriptions-item>
      </el-descriptions>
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
import { onMounted, ref, reactive } from 'vue'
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
  }).catch(error => {
    console.error("Failed to fetch SCL-90 data:", error);
    // Fallback to placeholder data or show error message
    checkTime.value = new Date().toLocaleString();
    aiEvaluation.value = "无法加载SCL-90数据，请稍后再试。";
    // Optionally clear or set indicators and factorScores to default/error states
  });
}

// TODO: Implement if trend chart is needed
// function getScal90ListByLatest(query) {
//   listScal90ByLatest(query).then((response) => {
//     const scal90List = response.rows;
//     // Populate chartData if a trend chart component is added
//   });
// }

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
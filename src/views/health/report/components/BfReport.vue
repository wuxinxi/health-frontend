<template>
  <div class="blood-fat-report">
    <div class="report-container">
      <!-- 左侧：最近一次体检详情 -->
      <div class="latest-details">
        <h4>最近一次体检详情</h4>
        <el-descriptions :column="1" border class="details-descriptions">
          <el-descriptions-item label="测量时间">{{ latestData.measured_at }}</el-descriptions-item>
          <el-descriptions-item label="胆固醇">{{ latestData.cholesterol }} mmol/L</el-descriptions-item>
          <el-descriptions-item label="HDL">{{ latestData.hdl }} mmol/L</el-descriptions-item>
          <el-descriptions-item label="LDL">{{ latestData.ldl }} mmol/L</el-descriptions-item>
          <el-descriptions-item label="甘油三酯">{{ latestData.trig }} mmol/L</el-descriptions-item>
        </el-descriptions>
        <div class="ai-suggestion-block">
          <span class="label">AI建议：</span>
          <div class="value scrollable">
            <el-icon class="expand-icon" @click="showAiSuggestionDialog = true"><ZoomIn /></el-icon>
            <MarkdownViewer :content="latestData.ai_suggestion" />
          </div>
        </div>

        <el-dialog
          v-model="showAiSuggestionDialog"
          title="AI建议详情"
          width="60%"
          destroy-on-close
        >
          <MarkdownViewer :content="latestData.ai_suggestion" />
        </el-dialog>
      </div>
      
      <!-- 右侧：历史趋势 -->
      <div class="trend-chart">
        <h4>历史趋势</h4>
          <TrendCard :chart-data="chartData" />
      </div>
    </div>
  </div>
</template>

<script setup>
import TrendCard from '@/components/HealthDetail/TrendCard.vue';
import i18n from '@/language';
import { computed, onMounted, reactive, ref } from 'vue';
import { ElDescriptions, ElDescriptionsItem, ElDialog, ElIcon } from 'element-plus';
import { ZoomIn } from '@element-plus/icons-vue';
import MarkdownViewer from '@/components/MarkdownViewer/index.vue';


const showAiSuggestionDialog = ref(false);

const props = defineProps({
  data: {
    type: Array,
    default: () => [],
  },
});

const latestData = computed(() => {
  return props.data[props.data.length - 1] || {};
});

const chartData = reactive({
  labels: [],
  datasets: [
    {
      label: i18n.global.t('views.bf.indicators.cholesterol'),
      data: [],
      borderColor: '#FF6384'
    },
    {
      label: i18n.global.t('views.bf.indicators.hdl'),
      data: [],
      borderColor: '#36A2EB'
    },
    {
      label: i18n.global.t('views.bf.indicators.ldl'),
      data: [],
      borderColor: '#4BC0C0'
    },
    {
      label: i18n.global.t('views.bf.indicators.trig'),
      data: [],
      borderColor: '#FF9F40'
    }
  ]
});

onMounted(() => {
  const lipidsList = props.data;
  chartData.labels = lipidsList.map(item => item.measured_at);
  chartData.datasets[0].data = lipidsList.map(item => item.cholesterol);
  chartData.datasets[1].data = lipidsList.map(item => item.hdl);
  chartData.datasets[2].data = lipidsList.map(item => item.ldl);
  chartData.datasets[3].data = lipidsList.map(item => item.trig);
});
</script>

<style scoped>
.blood-fat-report {
  padding: 20px;
}

.report-container {
  display: flex;
  gap: 20px;
}

.latest-details, .trend-chart {
  flex: 1;
  background: #fff;
  border-radius: 8px;
  padding: 20px 20px 0px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

h4 {
  margin: 0 0 20px 0;
  color: #303133;
  font-size: 16px;
}

.details-descriptions {
  margin-bottom: 20px;
}

.ai-suggestion-block {
  margin-top: 20px;
}

.ai-suggestion-block .label {
  color: #606266;
  font-weight: bold;
  margin-bottom: 10px;
  display: block;
}

.ai-suggestion-block .value {
  padding: 15px;
  background: #f5f7fa;
  border-radius: 8px;
  max-height: 150px;
  overflow-y: auto;
  line-height: 1.8;
  color: #303133;
  box-shadow: inset 0 1px 3px rgba(0,0,0,0.05);
  position: relative; /* Added for positioning the icon */
}

.ai-suggestion-block .value .expand-icon {
  position: sticky;
  top: 10px; /* Adjust as needed */
  float: right;
  cursor: pointer;
  font-size: 28px;
  color: #409EFF; /* El-icon primary color */
  background-color: #fff;
  border-radius: 50%;
  padding: 5px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  transition: all 0.3s ease;
  z-index: 1; /* Ensure it's above the content */
  margin-left: 10px; /* Add some space to the left of the icon */
}

.ai-suggestion-block .value .expand-icon:hover {
  transform: scale(1.1);
  color: #66b1ff;
}

</style>
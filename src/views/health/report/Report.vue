<template>
  <div class="app-container">

    <button class="print" v-print="print">打印</button>
    <div id="printMe" class="health-report">

      <!-- 封面 -->
      <ReportCover />
      <div class="trend-chart">
        <h4 class="chart-title">历史趋势图</h4>
        <div class="chart-container" ref="chartRef"></div>
      </div>

      <ReportTrend :data="chartData" />
    </div>

  </div>
</template>

<script setup>
import useTagsViewStore from '@/store/modules/tagsView';
import * as echarts from 'echarts';
import { getCurrentInstance, onMounted, ref } from 'vue';
import ReportCover from './components/ReportCover.vue';
import ReportTrend from './components/ReportTrend.vue';

const { proxy } = getCurrentInstance();
const tagsViewStore = useTagsViewStore()
const chartRef = ref(null);
let chartInstance = null; // 提升作用域

const chartData = reactive({
  labels: ['2021-12-12 12:12:23', '2021-12-12 12:12:23', '2021-12-12 12:12:23', '2021-12-12 12:12:23', '2021-12-12 12:12:23', '2021-12-12 12:12:23', '2021-12-12 12:12:23', '2021-12-12 12:12:23'],
  datasets: [
    {
      label: 'BS',
      data: [10, 20, 30, 20, 30, 40, 50, 20],
      borderColor: '#FF6384'
    }
  ]
})

onMounted(() => {
  tagsViewStore.updateVisitedView({
    path: proxy.$route.path,
    title: "new tiot"
  });

  if (chartRef.value) {
    chartInstance = echarts.init(chartRef.value);
    const dates = testData.historyData.map(item => item.date);
    const option = {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'cross' }
      },
      legend: {
        data: ['收缩压', '舒张压', '心率']
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '15%',
        top: '10%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: dates,
        axisLabel: {
          rotate: 45,
          fontSize: 10
        }
      },
      yAxis: {
        type: 'value',
        name: testData.unit,
        nameLocation: 'middle',
        nameGap: 30,
        axisLabel: {
          fontSize: 10
        }
      },
      series: [
        {
          name: '收缩压',
          type: 'line',
          data: testData.historyData.map(item => item.systolic),
          smooth: true,
          lineStyle: { color: '#e74c3c' },
          itemStyle: { color: '#e74c3c' }
        },
        {
          name: '舒张压',
          type: 'line',
          data: testData.historyData.map(item => item.diastolic),
          smooth: true,
          lineStyle: { color: '#3498db' },
          itemStyle: { color: '#3498db' }
        },
        {
          name: '心率',
          type: 'line',
          data: testData.historyData.map(item => item.heartRate),
          smooth: true,
          lineStyle: { color: '#2ecc71' },
          itemStyle: { color: '#2ecc71' }
        }
      ]
    };
    chartInstance.setOption(option);
    window.addEventListener('resize', () => chartInstance.resize());
  }
});

// 打印前后回调
const print = {
  id: 'printMe',
  popTitle: '打印报告',
  beforeOpenCallback: () => {
  },
  closeCallback: () => {
  }
};

const testData = {
  type: 'bp',
  name: '血压检测',
  unit: 'mmHg',
  currentValue: { systolic: 120, diastolic: 80, heartRate: 72 },
  referenceRange: { systolic: '90-140', diastolic: '60-90', heartRate: '60-100' },
  status: 'normal',
  aiSuggestion: '血压正常，建议保持健康的生活方式，定期监测。',
  historyData: [
    { date: '2024-01-15', systolic: 120, diastolic: 80, heartRate: 72 },
    { date: '2024-01-08', systolic: 118, diastolic: 78, heartRate: 70 },
    { date: '2024-01-01', systolic: 125, diastolic: 82, heartRate: 75 },
    { date: '2023-12-25', systolic: 122, diastolic: 79, heartRate: 73 },
    { date: '2023-12-18', systolic: 128, diastolic: 85, heartRate: 78 },
    { date: '2023-12-11', systolic: 115, diastolic: 75, heartRate: 68 },
    { date: '2023-12-04', systolic: 130, diastolic: 88, heartRate: 80 },
    { date: '2023-11-27', systolic: 125, diastolic: 82, heartRate: 76 },
    { date: '2023-11-20', systolic: 118, diastolic: 77, heartRate: 71 },
    { date: '2023-11-13', systolic: 122, diastolic: 80, heartRate: 74 }
  ]
}


</script>

<style scoped>
.app-container {
  /* padding: 20px; */
  min-height: 100vh;
}

.health-report {
  background: white;
  /* padding: 40px; */

  border-radius: 8px;
  /* max-width: 1000px; */
  margin: 0 auto;
}

.print {
  float: right;
  background-color: rgba(56, 71, 233, 0.9);
  padding: 10px 15px;
  border-radius: 10px;
  color: #fff;
}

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

.trend-chart {
  margin-top: 20px;
}

.chart-title {
  font-size: 16px;
  font-weight: 600;
  color: #2c3e50;
  margin: 0 0 15px 0;
}

.chart-container {
  width: 600px;
  height: 300px;
}

@media print {
  .chart-container {
    width: 600px !important;
    /* 你可以根据实际页面宽度调整 */
    height: 300px !important;

  }
}
</style>
<template>
  <div class="app-container">

    <div class="print" @click="handlePrint">打印</div>
    <div class="health-report" v-print="printOptions" id="printContent">

      <!-- 封面 -->
      <ReportCover />
      
      <div class="test-results">
        <TestItemCard 
          v-for="item in testItems" 
          :key="item.type"
          :test-data="item"
        />
      </div>
      

    </div>

  </div>
</template>

<script setup>
import useTagsViewStore from '@/store/modules/tagsView';
import { onMounted } from 'vue';
import ReportCover from './components/ReportCover.vue';
import TestItemCard from './components/TestItemCard.vue';

const { proxy } = getCurrentInstance();
const tagsViewStore = useTagsViewStore()
onMounted(() => {
  tagsViewStore.updateVisitedView({
    path: proxy.$route.path,
    title: "new tiot"
  })
})

function handlePrint() {
 
}


const testItems = reactive([
  {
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
  },
  {
    type: 'bo',
    name: '血氧检测',
    unit: '%',
    currentValue: { bloodOxygen: 98, heartRate: 72 },
    referenceRange: { bloodOxygen: '95-100', heartRate: '60-100' },
    status: 'normal',
    aiSuggestion: '血氧饱和度正常，心肺功能良好。',
    historyData: [
      { date: '2024-01-15', bloodOxygen: 98, heartRate: 72 },
      { date: '2024-01-08', bloodOxygen: 97, heartRate: 70 },
      { date: '2024-01-01', bloodOxygen: 99, heartRate: 75 },
      { date: '2023-12-25', bloodOxygen: 98, heartRate: 73 },
      { date: '2023-12-18', bloodOxygen: 96, heartRate: 78 },
      { date: '2023-12-11', bloodOxygen: 97, heartRate: 68 },
      { date: '2023-12-04', bloodOxygen: 98, heartRate: 80 },
      { date: '2023-11-27', bloodOxygen: 99, heartRate: 76 },
      { date: '2023-11-20', bloodOxygen: 97, heartRate: 71 },
      { date: '2023-11-13', bloodOxygen: 98, heartRate: 74 }
    ]
  },
  {
    type: 'temperature',
    name: '体温检测',
    unit: '°C',
    currentValue: 36.5,
    referenceRange: '36.0-37.2',
    status: 'normal',
    aiSuggestion: '体温正常，无发热症状。',
    historyData: [
      { date: '2024-01-15', temperature: 36.5 },
      { date: '2024-01-08', temperature: 36.3 },
      { date: '2024-01-01', temperature: 36.7 },
      { date: '2023-12-25', temperature: 36.4 },
      { date: '2023-12-18', temperature: 36.8 },
      { date: '2023-12-11', temperature: 36.2 },
      { date: '2023-12-04', temperature: 36.6 },
      { date: '2023-11-27', temperature: 36.5 },
      { date: '2023-11-20', temperature: 36.3 },
      { date: '2023-11-13', temperature: 36.4 }
    ]
  },
  {
    type: 'bf',
    name: '血脂检测',
    unit: 'mmol/L',
    currentValue: { cholesterol: 4.2, hdl: 1.2, ldl: 2.8, trig: 1.5 },
    referenceRange: { cholesterol: '<5.2', hdl: '>1.0', ldl: '<3.4', trig: '<1.7' },
    status: 'normal',
    aiSuggestion: '血脂水平正常，建议继续保持低脂饮食和适量运动。',
    historyData: [
      { date: '2024-01-15', cholesterol: 4.2, hdl: 1.2, ldl: 2.8, trig: 1.5 },
      { date: '2024-01-08', cholesterol: 4.5, hdl: 1.1, ldl: 3.0, trig: 1.6 },
      { date: '2024-01-01', cholesterol: 4.0, hdl: 1.3, ldl: 2.6, trig: 1.4 },
      { date: '2023-12-25', cholesterol: 4.8, hdl: 1.0, ldl: 3.2, trig: 1.8 },
      { date: '2023-12-18', cholesterol: 3.8, hdl: 1.4, ldl: 2.4, trig: 1.3 },
      { date: '2023-12-11', cholesterol: 4.3, hdl: 1.2, ldl: 2.9, trig: 1.5 },
      { date: '2023-12-04', cholesterol: 4.6, hdl: 1.1, ldl: 3.1, trig: 1.7 },
      { date: '2023-11-27', cholesterol: 4.1, hdl: 1.3, ldl: 2.7, trig: 1.4 },
      { date: '2023-11-20', cholesterol: 4.4, hdl: 1.2, ldl: 2.8, trig: 1.6 },
      { date: '2023-11-13', cholesterol: 4.0, hdl: 1.3, ldl: 2.6, trig: 1.5 }
    ]
  },
  {
    type: 'bs',
    name: '血糖检测',
    unit: 'mmol/L',
    currentValue: 5.2,
    referenceRange: '3.9-6.1',
    status: 'normal',
    aiSuggestion: '血糖水平正常，建议保持规律饮食和适量运动。',
    historyData: [
      { date: '2024-01-15', bs: 5.2 },
      { date: '2024-01-08', bs: 5.0 },
      { date: '2024-01-01', bs: 5.5 },
      { date: '2023-12-25', bs: 4.8 },
      { date: '2023-12-18', bs: 5.8 },
      { date: '2023-12-11', bs: 4.9 },
      { date: '2023-12-04', bs: 5.3 },
      { date: '2023-11-27', bs: 5.1 },
      { date: '2023-11-20', bs: 4.7 },
      { date: '2023-11-13', bs: 5.4 }
    ]
  }
])

const summaryData = reactive({
  totalTests: testItems.length,
  normalTests: testItems.filter(item => item.status === 'normal').length,
  abnormalTests: testItems.filter(item => item.status === 'abnormal').length,
  overallAssessment: '体检结果总体良好，各项指标基本正常。建议继续保持健康的生活方式，定期进行体检。',
  recommendations: [
    '保持规律作息，保证充足睡眠',
    '均衡饮食，多摄入蔬菜水果',
    '适量运动，每周至少150分钟中等强度运动',
    '定期体检，建议每年进行一次全面体检',
    '如有不适及时就医'
  ]
})

const printOptions = {
  id: 'printContent',
  popTitle: '打印预览',
  extraHead: '<link href="https://cdn.tailwindcss.com" rel="stylesheet">',
  // 其他配置选项...
}

</script>

<style scoped>
.app-container {
  padding: 20px;
  min-height: 100vh;
}

.health-report {
  background: white;
  padding: 40px;
  
  border-radius: 8px;
  max-width: 1000px;
  margin: 0 auto;
}

.print {
  float: right;
  background-color: rgba(56, 71, 233, 0.9);
  padding: 10px 15px;
  border-radius: 10px;
  color: #fff;
}
</style>
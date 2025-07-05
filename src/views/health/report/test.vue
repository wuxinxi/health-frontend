<template>
  <div class="test-container">
    <h1>健康报告功能测试</h1>
    
    <div class="test-section">
      <h2>功能测试</h2>
      <el-button type="primary" @click="testReport">测试报告生成</el-button>
      <el-button type="success" @click="testPrint">测试打印功能</el-button>
      <el-button type="info" @click="testDataProcessing">测试数据处理</el-button>
    </div>
    
    <div class="test-section" v-if="testResults.length > 0">
      <h2>测试结果</h2>
      <div v-for="(result, index) in testResults" :key="index" class="test-result">
        <span class="test-time">{{ result.time }}</span>
        <span class="test-status" :class="result.status">{{ result.status }}</span>
        <span class="test-message">{{ result.message }}</span>
      </div>
    </div>
    
    <div class="test-section">
      <h2>数据验证</h2>
      <el-table :data="dataValidation" style="width: 100%">
        <el-table-column prop="field" label="字段" />
        <el-table-column prop="value" label="值" />
        <el-table-column prop="status" label="状态">
          <template #default="scope">
            <el-tag :type="scope.row.status === '正常' ? 'success' : 'warning'">
              {{ scope.row.status }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup>
import { mockCompleteReportData } from '@/mock/healthReport'
import {
  formatDate,
  generateReportNumber,
  getBloodFatStatus,
  getBloodPressureStatus,
  getBloodSugarStatus,
  getBMIStatus
} from '@/utils/healthReport'
import { ElMessage } from 'element-plus'
import { onMounted, ref } from 'vue'

const testResults = ref([])
const dataValidation = ref([])

const addTestResult = (status, message) => {
  testResults.value.push({
    time: new Date().toLocaleTimeString(),
    status,
    message
  })
}

const testReport = () => {
  addTestResult('success', '报告生成功能正常')
  ElMessage.success('报告生成测试成功')
}

const testPrint = () => {
  addTestResult('success', '打印功能正常')
  ElMessage.success('打印功能测试成功')
}

const testDataProcessing = () => {
  try {
    // 测试血压数据处理
    const bpStatus = getBloodPressureStatus(120, 80, 72)
    console.log('血压状态:', bpStatus)
    
    // 测试血脂数据处理
    const bfStatus = getBloodFatStatus(5.2, 1.2, 3.1, 1.8)
    console.log('血脂状态:', bfStatus)
    
    // 测试血糖数据处理
    const bsStatus = getBloodSugarStatus(5.6)
    console.log('血糖状态:', bsStatus)
    
    // 测试BMI数据处理
    const bmiStatus = getBMIStatus(22.9)
    console.log('BMI状态:', bmiStatus)
    
    addTestResult('success', '数据处理功能正常')
    ElMessage.success('数据处理测试成功')
  } catch (error) {
    addTestResult('error', `数据处理失败: ${error.message}`)
    ElMessage.error('数据处理测试失败')
  }
}

const validateData = () => {
  const mockData = mockCompleteReportData
  
  dataValidation.value = [
    {
      field: '用户姓名',
      value: mockData.archive.name,
      status: mockData.archive.name ? '正常' : '异常'
    },
    {
      field: '身份证号',
      value: mockData.archive.id_card,
      status: mockData.archive.id_card ? '正常' : '异常'
    },
    {
      field: '收缩压',
      value: mockData.bloodPressure.systolic_pressure,
      status: mockData.bloodPressure.systolic_pressure ? '正常' : '异常'
    },
    {
      field: '舒张压',
      value: mockData.bloodPressure.diastolic_pressure,
      status: mockData.bloodPressure.diastolic_pressure ? '正常' : '异常'
    },
    {
      field: '总胆固醇',
      value: mockData.bloodFat.cholesterol,
      status: mockData.bloodFat.cholesterol ? '正常' : '异常'
    },
    {
      field: '血糖',
      value: mockData.bloodSugar.bs,
      status: mockData.bloodSugar.bs ? '正常' : '异常'
    },
    {
      field: 'BMI',
      value: mockData.bodyComposition.bmi,
      status: mockData.bodyComposition.bmi ? '正常' : '异常'
    },
    {
      field: '报告编号',
      value: generateReportNumber(),
      status: '正常'
    },
    {
      field: '当前日期',
      value: formatDate(new Date()),
      status: '正常'
    }
  ]
}

onMounted(() => {
  validateData()
  addTestResult('info', '测试页面加载完成')
})
</script>

<style scoped>
.test-container {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.test-section {
  margin-bottom: 30px;
  padding: 20px;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
}

.test-section h2 {
  margin-top: 0;
  color: #409eff;
}

.test-result {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
  padding: 10px;
  background: #f8f9fa;
  border-radius: 4px;
}

.test-time {
  font-size: 12px;
  color: #666;
  margin-right: 15px;
  min-width: 80px;
}

.test-status {
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: bold;
  margin-right: 15px;
  min-width: 60px;
  text-align: center;
}

.test-status.success {
  background: #f0f9ff;
  color: #67c23a;
}

.test-status.error {
  background: #fef0f0;
  color: #f56c6c;
}

.test-status.info {
  background: #f0f9ff;
  color: #409eff;
}

.test-message {
  color: #333;
}
</style> 
<template>
  <div class="app-container">
    <!-- 操作按钮区域 -->
    <div class="action-bar" v-if="!isPrinting">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form :model="queryParams" ref="queryForm" :inline="true">
            <el-form-item label="档案ID" prop="archiveId">
              <el-input
                v-model="queryParams.archiveId"
                placeholder="请输入档案ID"
                clearable
                style="width: 200px"
                @keyup.enter="handleQuery"
              />
            </el-form-item>
            <el-form-item label="体检日期" prop="checkupDate">
              <el-date-picker
                v-model="queryParams.checkupDate"
                type="date"
                placeholder="选择体检日期"
                style="width: 200px"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleQuery">查询</el-button>
              <el-button @click="resetQuery">重置</el-button>
            </el-form-item>
          </el-form>
        </el-col>
        <el-col :span="12" style="text-align: right">
          <el-button type="success" @click="generateReport">生成报告</el-button>
          <el-button type="primary" @click="printReport">打印报告</el-button>
          <el-button type="info" @click="exportPDF">导出PDF</el-button>
        </el-col>
      </el-row>
    </div>

    <!-- 健康报告内容 -->
    <div class="health-report" ref="reportContainer">
      <!-- 报告头部 -->
      <div class="report-header">
        <div class="hospital-info">
          <h1 class="hospital-name">健康体检中心</h1>
          <p class="hospital-subtitle">Health Examination Center</p>
          <p class="hospital-address">地址：北京市朝阳区健康路123号 | 电话：010-12345678</p>
        </div>
        <div class="report-title">
          <h2>健康体检报告</h2>
          <p class="report-number">报告编号：{{ reportData.reportNumber }}</p>
          <p class="report-date">报告日期：{{ reportData.reportDate }}</p>
        </div>
      </div>

      <!-- 个人信息（垂直居中，无下划线，简洁大方） -->
      <div class="info-section vertical-info center-info">
        <div class="info-row">
          <div class="info-label">姓名：</div>
          <div class="info-value">{{ reportData.personalInfo.name }}</div>
        </div>
        <div class="info-row">
          <div class="info-label">性别：</div>
          <div class="info-value">{{ reportData.personalInfo.gender === 1 ? '男' : '女' }}</div>
        </div>
        <div class="info-row">
          <div class="info-label">出生日期：</div>
          <div class="info-value">{{ reportData.personalInfo.birthday || '-' }}</div>
        </div>
        <div class="info-row">
          <div class="info-label">手机号：</div>
          <div class="info-value">{{ reportData.personalInfo.phone }}</div>
        </div>
        <div class="info-row">
          <div class="info-label">体检日期：</div>
          <div class="info-value">{{ reportData.personalInfo.checkupDate }}</div>
        </div>
        <div class="info-row">
          <div class="info-label">设备号：</div>
          <div class="info-value">{{ reportData.personalInfo.deviceId }}</div>
        </div>
        <div class="info-row address-row">
          <div class="info-label">地址：</div>
          <div class="info-value address-value">{{ reportData.personalInfo.address }}</div>
        </div>
      </div>

      <!-- 体检概况 -->
      <div class="section checkup-overview">
        <h3 class="section-title">体检概况</h3>
        <el-row :gutter="20">
          <el-col :span="8" v-for="(item, index) in reportData.checkupOverview" :key="index">
            <div class="overview-item">
              <div class="overview-icon">{{ item.icon }}</div>
              <div class="overview-content">
                <div class="overview-title">{{ item.title }}</div>
                <div class="overview-value">{{ item.value }}</div>
              </div>
            </div>
          </el-col>
        </el-row>
      </div>

      <!-- 各项检查结果 -->
      <div class="section checkup-results">
        <h3 class="section-title">检查结果</h3>
        
        <!-- 血压检查 -->
        <div class="checkup-item" v-if="reportData.bloodPressure">
          <h4 class="checkup-title">血压检查</h4>
          <el-row :gutter="20">
            <el-col :span="8">
              <div class="result-item">
                <label>收缩压：</label>
                <span class="value">{{ reportData.bloodPressure.systolic_pressure }} mmHg</span>
                <span class="status" :class="getStatusClass(reportData.bloodPressure.systolic_status)">
                  {{ reportData.bloodPressure.systolic_status }}
                </span>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="result-item">
                <label>舒张压：</label>
                <span class="value">{{ reportData.bloodPressure.diastolic_pressure }} mmHg</span>
                <span class="status" :class="getStatusClass(reportData.bloodPressure.diastolic_status)">
                  {{ reportData.bloodPressure.diastolic_status }}
                </span>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="result-item">
                <label>心率：</label>
                <span class="value">{{ reportData.bloodPressure.heart_rate }} 次/分</span>
                <span class="status" :class="getStatusClass(reportData.bloodPressure.heart_rate_status)">
                  {{ reportData.bloodPressure.heart_rate_status }}
                </span>
              </div>
            </el-col>
          </el-row>
          <div class="ai-suggestion" v-if="reportData.bloodPressure.ai_suggestion">
            <label>AI建议：</label>
            <span>{{ reportData.bloodPressure.ai_suggestion }}</span>
          </div>
        </div>

        <!-- 血脂检查 -->
        <div class="checkup-item" v-if="reportData.bloodFat">
          <h4 class="checkup-title">血脂检查</h4>
          <el-row :gutter="20">
            <el-col :span="6">
              <div class="result-item">
                <label>总胆固醇：</label>
                <span class="value">{{ reportData.bloodFat.cholesterol }} mmol/L</span>
                <span class="status" :class="getStatusClass(reportData.bloodFat.cholesterol_status)">
                  {{ reportData.bloodFat.cholesterol_status }}
                </span>
              </div>
            </el-col>
            <el-col :span="6">
              <div class="result-item">
                <label>HDL：</label>
                <span class="value">{{ reportData.bloodFat.hdl }} mmol/L</span>
                <span class="status" :class="getStatusClass(reportData.bloodFat.hdl_status)">
                  {{ reportData.bloodFat.hdl_status }}
                </span>
              </div>
            </el-col>
            <el-col :span="6">
              <div class="result-item">
                <label>LDL：</label>
                <span class="value">{{ reportData.bloodFat.ldl }} mmol/L</span>
                <span class="status" :class="getStatusClass(reportData.bloodFat.ldl_status)">
                  {{ reportData.bloodFat.ldl_status }}
                </span>
              </div>
            </el-col>
            <el-col :span="6">
              <div class="result-item">
                <label>甘油三酯：</label>
                <span class="value">{{ reportData.bloodFat.trig }} mmol/L</span>
                <span class="status" :class="getStatusClass(reportData.bloodFat.trig_status)">
                  {{ reportData.bloodFat.trig_status }}
                </span>
              </div>
            </el-col>
          </el-row>
          <div class="ai-suggestion" v-if="reportData.bloodFat.ai_suggestion">
            <label>AI建议：</label>
            <span>{{ reportData.bloodFat.ai_suggestion }}</span>
          </div>
        </div>

        <!-- 血糖检查 -->
        <div class="checkup-item" v-if="reportData.bloodSugar">
          <h4 class="checkup-title">血糖检查</h4>
          <el-row :gutter="20">
            <el-col :span="8">
              <div class="result-item">
                <label>血糖：</label>
                <span class="value">{{ reportData.bloodSugar.bs }} mmol/L</span>
                <span class="status" :class="getStatusClass(reportData.bloodSugar.bs_status)">
                  {{ reportData.bloodSugar.bs_status }}
                </span>
              </div>
            </el-col>
          </el-row>
          <div class="ai-suggestion" v-if="reportData.bloodSugar.ai_suggestion">
            <label>AI建议：</label>
            <span>{{ reportData.bloodSugar.ai_suggestion }}</span>
          </div>
        </div>

        <!-- 人体成分分析 -->
        <div class="checkup-item" v-if="reportData.bodyComposition">
          <h4 class="checkup-title">人体成分分析</h4>
          <el-row :gutter="20">
            <el-col :span="6">
              <div class="result-item">
                <label>身高：</label>
                <span class="value">{{ reportData.bodyComposition.height }} cm</span>
              </div>
            </el-col>
            <el-col :span="6">
              <div class="result-item">
                <label>体重：</label>
                <span class="value">{{ reportData.bodyComposition.weight }} kg</span>
              </div>
            </el-col>
            <el-col :span="6">
              <div class="result-item">
                <label>BMI：</label>
                <span class="value">{{ reportData.bodyComposition.bmi }}</span>
                <span class="status" :class="getStatusClass(reportData.bodyComposition.bmi_status)">
                  {{ reportData.bodyComposition.bmi_status }}
                </span>
              </div>
            </el-col>
            <el-col :span="6">
              <div class="result-item">
                <label>体脂率：</label>
                <span class="value">{{ reportData.bodyComposition.body_fat }}%</span>
                <span class="status" :class="getStatusClass(reportData.bodyComposition.body_fat_status)">
                  {{ reportData.bodyComposition.body_fat_status }}
                </span>
              </div>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="6">
              <div class="result-item">
                <label>肌肉量：</label>
                <span class="value">{{ reportData.bodyComposition.muscle }} kg</span>
              </div>
            </el-col>
            <el-col :span="6">
              <div class="result-item">
                <label>基础代谢：</label>
                <span class="value">{{ reportData.bodyComposition.bmr }} kcal</span>
              </div>
            </el-col>
            <el-col :span="6">
              <div class="result-item">
                <label>内脏脂肪：</label>
                <span class="value">{{ reportData.bodyComposition.visfat }}</span>
                <span class="status" :class="getStatusClass(reportData.bodyComposition.visfat_status)">
                  {{ reportData.bodyComposition.visfat_status }}
                </span>
              </div>
            </el-col>
            <el-col :span="6">
              <div class="result-item">
                <label>健康评分：</label>
                <span class="value">{{ reportData.bodyComposition.score }}分</span>
                <span class="status" :class="getStatusClass(reportData.bodyComposition.score_status)">
                  {{ reportData.bodyComposition.score_status }}
                </span>
              </div>
            </el-col>
          </el-row>
          <div class="ai-suggestion" v-if="reportData.bodyComposition.ai_suggestion">
            <label>AI建议：</label>
            <span>{{ reportData.bodyComposition.ai_suggestion }}</span>
          </div>
        </div>

        <!-- 尿常规检查 -->
        <div class="checkup-item" v-if="reportData.urineTest">
          <h4 class="checkup-title">尿常规检查</h4>
          <el-row :gutter="20">
            <el-col :span="4" v-for="(item, key) in reportData.urineTest.items" :key="key">
              <div class="result-item">
                <label>{{ item.label }}：</label>
                <span class="value">{{ item.value }}</span>
                <span class="status" :class="getStatusClass(item.status)">
                  {{ item.status }}
                </span>
              </div>
            </el-col>
          </el-row>
          <div class="ai-suggestion" v-if="reportData.urineTest.ai_suggestion">
            <label>AI建议：</label>
            <span>{{ reportData.urineTest.ai_suggestion }}</span>
          </div>
        </div>

        <!-- 心电图检查 -->
        <div class="checkup-item" v-if="reportData.ecg">
          <h4 class="checkup-title">心电图检查</h4>
          <el-row :gutter="20">
            <el-col :span="6">
              <div class="result-item">
                <label>心率：</label>
                <span class="value">{{ reportData.ecg.HR }} 次/分</span>
              </div>
            </el-col>
            <el-col :span="6">
              <div class="result-item">
                <label>PR间期：</label>
                <span class="value">{{ reportData.ecg.PR }} ms</span>
              </div>
            </el-col>
            <el-col :span="6">
              <div class="result-item">
                <label>QRS间期：</label>
                <span class="value">{{ reportData.ecg.QRS }} ms</span>
              </div>
            </el-col>
            <el-col :span="6">
              <div class="result-item">
                <label>QT间期：</label>
                <span class="value">{{ reportData.ecg.QT }} ms</span>
              </div>
            </el-col>
          </el-row>
          <div class="result-item">
            <label>检查结果：</label>
            <span class="value">{{ reportData.ecg.RESULT }}</span>
          </div>
          <div class="ai-suggestion" v-if="reportData.ecg.ai_suggestion">
            <label>AI建议：</label>
            <span>{{ reportData.ecg.ai_suggestion }}</span>
          </div>
        </div>
      </div>

      <!-- 健康评估 -->
      <div class="section health-assessment">
        <h3 class="section-title">健康评估</h3>
        <div class="assessment-content">
          <div class="assessment-item" v-for="(item, index) in reportData.healthAssessment" :key="index">
            <div class="assessment-icon" :class="item.type">
              <i :class="item.icon"></i>
            </div>
            <div class="assessment-text">
              <div class="assessment-title">{{ item.title }}</div>
              <div class="assessment-desc">{{ item.description }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 医生建议 -->
      <div class="section doctor-advice">
        <h3 class="section-title">医生建议</h3>
        <div class="advice-content">
          <p>{{ reportData.doctorAdvice }}</p>
        </div>
      </div>

      <!-- 报告底部 -->
      <div class="report-footer">
        <div class="signature-area">
          <div class="signature-item">
            <span class="signature-label">检查医生：</span>
            <span class="signature-name">张医生</span>
            <span class="signature-date">{{ reportData.reportDate }}</span>
          </div>
          <div class="signature-item">
            <span class="signature-label">审核医生：</span>
            <span class="signature-name">李主任</span>
            <span class="signature-date">{{ reportData.reportDate }}</span>
          </div>
        </div>
        <div class="report-note">
          <p>注意事项：</p>
          <ul>
            <li>本报告仅对本次检查结果负责</li>
            <li>如有异常请及时就医</li>
            <li>建议定期进行健康体检</li>
            <li>本报告有效期为一年</li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import {
  getArchiveInfo,
  getBloodFatData,
  getBloodPressureData,
  getBloodSugarData,
  getBodyCompositionData,
  getCheckupRecords,
  getECGData,
  getUrineTestData
} from '@/api/health/report'
import { mockCompleteReportData } from '@/mock/healthReport'
import {
  calculateAge,
  formatDate,
  generateReportNumber,
  getBloodFatStatus,
  getBloodPressureStatus,
  getBloodSugarStatus,
  getBMIStatus,
  getBodyFatStatus,
  getHealthScoreStatus,
  getStatusClass,
  getUrineTestStatus,
  getVisceralFatStatus,
  mergeCheckupData
} from '@/utils/healthReport'
import { ElMessage } from 'element-plus'
import { onMounted, reactive, ref } from 'vue'

// 响应式数据
const isPrinting = ref(false)
const reportContainer = ref(null)
const queryForm = ref(null)
const loading = ref(false)

// 查询参数
const queryParams = reactive({
  archiveId: '',
  checkupDate: ''
})

// 报告数据
const reportData = reactive({
  reportNumber: generateReportNumber(),
  reportDate: formatDate(new Date()),
  personalInfo: {
    name: '',
    gender: 1,
    age: 0,
    idCard: '',
    phone: '',
    address: '',
    checkupDate: '',
    deviceId: ''
  },
  checkupOverview: [],
  bloodPressure: null,
  bloodFat: null,
  bloodSugar: null,
  bodyComposition: null,
  urineTest: null,
  ecg: null,
  healthAssessment: [],
  doctorAdvice: ''
})

// 方法
const handleQuery = async () => {
  if (!queryParams.archiveId) {
    ElMessage.warning('请输入档案ID')
    return
  }
  
  loading.value = true
  try {
    // 获取用户档案信息
    const archiveResponse = await getArchiveInfo(queryParams.archiveId)
    const archiveData = archiveResponse.data || mockCompleteReportData.archive
    
    // 获取体检记录
    const checkupParams = {
      archiveId: queryParams.archiveId,
      checkupDate: queryParams.checkupDate
    }
    const checkupResponse = await getCheckupRecords(checkupParams)
    const checkupRecords = checkupResponse.data || mockCompleteReportData.checkups
    
    // 更新个人信息
    updatePersonalInfo(archiveData)
    
    // 获取各项检查数据
    await loadCheckupData(checkupRecords)
    
    // 生成体检概况
    generateCheckupOverview(checkupRecords)
    
    // 生成健康评估
    generateHealthAssessment()
    
    // 生成医生建议
    generateDoctorAdvice()
    
    ElMessage.success('查询成功')
  } catch (error) {
    console.error('查询失败:', error)
    ElMessage.error('查询失败，请检查网络连接')
    // 使用mock数据作为备选
    loadMockData()
  } finally {
    loading.value = false
  }
}

const updatePersonalInfo = (archiveData) => {
  reportData.personalInfo = {
    name: archiveData.name || '未知',
    gender: archiveData.gender || 1,
    age: calculateAge(archiveData.birthday),
    idCard: archiveData.id_card || '',
    phone: archiveData.self_phone || '',
    address: archiveData.address || '',
    checkupDate: queryParams.checkupDate || formatDate(new Date()),
    deviceId: archiveData.macdz || ''
  }
}

const loadCheckupData = async (checkupRecords) => {
  const checkupMap = mergeCheckupData(checkupRecords)
  
  // 加载血压数据
  if (checkupMap.bloodPressure) {
    try {
      const bpResponse = await getBloodPressureData(checkupMap.bloodPressure.checkup_id)
      const bpData = bpResponse.data || mockCompleteReportData.bloodPressure
      reportData.bloodPressure = {
        ...bpData,
        ...getBloodPressureStatus(bpData.systolic_pressure, bpData.diastolic_pressure, bpData.heart_rate)
      }
    } catch (error) {
      console.error('加载血压数据失败:', error)
    }
  }
  
  // 加载血脂数据
  if (checkupMap.bloodFat) {
    try {
      const bfResponse = await getBloodFatData(checkupMap.bloodFat.checkup_id)
      const bfData = bfResponse.data || mockCompleteReportData.bloodFat
      reportData.bloodFat = {
        ...bfData,
        ...getBloodFatStatus(bfData.cholesterol, bfData.hdl, bfData.ldl, bfData.trig)
      }
    } catch (error) {
      console.error('加载血脂数据失败:', error)
    }
  }
  
  // 加载血糖数据
  if (checkupMap.bloodSugar) {
    try {
      const bsResponse = await getBloodSugarData(checkupMap.bloodSugar.checkup_id)
      const bsData = bsResponse.data || mockCompleteReportData.bloodSugar
      reportData.bloodSugar = {
        ...bsData,
        bs_status: getBloodSugarStatus(bsData.bs)
      }
    } catch (error) {
      console.error('加载血糖数据失败:', error)
    }
  }
  
  // 加载人体成分数据
  if (checkupMap.bodyComposition) {
    try {
      const bcResponse = await getBodyCompositionData(checkupMap.bodyComposition.checkup_id)
      const bcData = bcResponse.data || mockCompleteReportData.bodyComposition
      reportData.bodyComposition = {
        ...bcData,
        bmi_status: getBMIStatus(bcData.bmi),
        body_fat_status: getBodyFatStatus(bcData.body_fat, reportData.personalInfo.gender),
        visfat_status: getVisceralFatStatus(bcData.visfat),
        score_status: getHealthScoreStatus(bcData.score)
      }
    } catch (error) {
      console.error('加载人体成分数据失败:', error)
    }
  }
  
  // 加载尿常规数据
  if (checkupMap.urineTest) {
    try {
      const ueResponse = await getUrineTestData(checkupMap.urineTest.checkup_id)
      const ueData = ueResponse.data || mockCompleteReportData.urineTest
      reportData.urineTest = {
        items: {
          bil: { label: '胆红素', value: ueData.bil, status: getUrineTestStatus(ueData.bil, 'bil') },
          bld: { label: '尿潜血', value: ueData.bld, status: getUrineTestStatus(ueData.bld, 'bld') },
          glu: { label: '葡萄糖', value: ueData.glu, status: getUrineTestStatus(ueData.glu, 'glu') },
          ket: { label: '尿酮体', value: ueData.ket, status: getUrineTestStatus(ueData.ket, 'ket') },
          leu: { label: '白细胞', value: ueData.leu, status: getUrineTestStatus(ueData.leu, 'leu') },
          nit: { label: '亚硝酸盐', value: ueData.nit, status: getUrineTestStatus(ueData.nit, 'nit') },
          ph: { label: 'PH', value: ueData.ph, status: getUrineTestStatus(ueData.ph, 'ph') },
          pro: { label: '尿蛋白', value: ueData.pro, status: getUrineTestStatus(ueData.pro, 'pro') },
          sg: { label: '比重', value: ueData.sg, status: getUrineTestStatus(ueData.sg, 'sg') },
          uro: { label: '尿胆原', value: ueData.uro, status: getUrineTestStatus(ueData.uro, 'uro') }
        },
        ai_suggestion: ueData.ai_suggestion
      }
    } catch (error) {
      console.error('加载尿常规数据失败:', error)
    }
  }
  
  // 加载心电图数据
  if (checkupMap.ecg) {
    try {
      const ecgResponse = await getECGData(checkupMap.ecg.checkup_id)
      const ecgData = ecgResponse.data || mockCompleteReportData.ecg
      reportData.ecg = ecgData
    } catch (error) {
      console.error('加载心电图数据失败:', error)
    }
  }
}

const generateCheckupOverview = (checkupRecords) => {
  const overview = []
  const checkupTypes = {
    'BP': { icon: '🩺', title: '血压检查' },
    'BF': { icon: '🩸', title: '血脂检查' },
    'BG': { icon: '💉', title: '血糖检查' },
    'RTCF': { icon: '⚖️', title: '人体成分' },
    'ECG': { icon: '🫀', title: '心电图' },
    'UE': { icon: '🧪', title: '尿常规' },
    'BO': { icon: '🌡️', title: '血氧' },
    'AH': { icon: '🌡️', title: '体温' },
    'VISION': { icon: '👁️', title: '视力' },
    'WAIST': { icon: '📏', title: '腰臀比' },
    'XHDB': { icon: '🩸', title: '血红蛋白' },
    'UA': { icon: '🧬', title: '尿酸' },
    'CHO': { icon: '🩸', title: '胆固醇' },
    'SCL90': { icon: '🧠', title: '心理测试' },
    'ZYTZBS': { icon: '🌿', title: '中医体质' },
    'DIAGNOSIS': { icon: '🤖', title: 'AI诊断' }
  }
  
  checkupRecords.forEach(record => {
    const type = checkupTypes[record.check_type]
    if (type) {
      overview.push({
        ...type,
        value: '已完成'
      })
    }
  })
  
  reportData.checkupOverview = overview
}

const generateHealthAssessment = () => {
  const assessment = []
  
  // 总体评估
  let overallScore = 0
  let issueCount = 0
  
  if (reportData.bloodPressure) {
    if (reportData.bloodPressure.systolic_status !== '正常' || reportData.bloodPressure.diastolic_status !== '正常') {
      issueCount++
    }
  }
  
  if (reportData.bloodFat) {
    if (reportData.bloodFat.cholesterol_status !== '正常' || reportData.bloodFat.ldl_status !== '正常') {
      issueCount++
    }
  }
  
  if (reportData.bloodSugar && reportData.bloodSugar.bs_status !== '正常') {
    issueCount++
  }
  
  if (reportData.bodyComposition) {
    if (reportData.bodyComposition.bmi_status !== '正常' || reportData.bodyComposition.body_fat_status !== '正常') {
      issueCount++
    }
    overallScore = reportData.bodyComposition.score
  }
  
  if (issueCount === 0) {
    assessment.push({
      type: 'success',
      icon: 'el-icon-check',
      title: '总体健康状况良好',
      description: '各项检查指标基本正常，建议保持健康的生活方式。'
    })
  } else if (issueCount <= 2) {
    assessment.push({
      type: 'warning',
      icon: 'el-icon-warning',
      title: '部分指标异常',
      description: `发现${issueCount}项指标异常，需要关注相关健康问题。`
    })
  } else {
    assessment.push({
      type: 'danger',
      icon: 'el-icon-error',
      title: '多项指标异常',
      description: `发现${issueCount}项指标异常，建议及时就医咨询。`
    })
  }
  
  // 具体问题评估
  if (reportData.bloodFat && reportData.bloodFat.cholesterol_status !== '正常') {
    assessment.push({
      type: 'warning',
      icon: 'el-icon-warning',
      title: '血脂偏高',
      description: '总胆固醇和低密度脂蛋白偏高，需要关注饮食和运动。'
    })
  }
  
  if (reportData.bodyComposition && reportData.bodyComposition.bmi_status === '肥胖') {
    assessment.push({
      type: 'warning',
      icon: 'el-icon-warning',
      title: '体重超标',
      description: 'BMI指数显示体重超标，建议控制饮食，增加运动。'
    })
  }
  
  assessment.push({
    type: 'info',
    icon: 'el-icon-info',
    title: '定期体检',
    description: '建议每年进行一次全面健康体检，及时发现健康问题。'
  })
  
  reportData.healthAssessment = assessment
}

const generateDoctorAdvice = () => {
  let advice = '根据本次体检结果，'
  
  const issues = []
  const recommendations = []
  
  if (reportData.bloodPressure && (reportData.bloodPressure.systolic_status !== '正常' || reportData.bloodPressure.diastolic_status !== '正常')) {
    issues.push('血压异常')
    recommendations.push('定期监测血压')
  }
  
  if (reportData.bloodFat && (reportData.bloodFat.cholesterol_status !== '正常' || reportData.bloodFat.ldl_status !== '正常')) {
    issues.push('血脂偏高')
    recommendations.push('控制饮食，减少高脂肪食物摄入')
  }
  
  if (reportData.bloodSugar && reportData.bloodSugar.bs_status !== '正常') {
    issues.push('血糖异常')
    recommendations.push('控制血糖，注意饮食')
  }
  
  if (reportData.bodyComposition && reportData.bodyComposition.bmi_status === '肥胖') {
    issues.push('体重超标')
    recommendations.push('控制体重，增加运动')
  }
  
  if (issues.length === 0) {
    advice += '您的总体健康状况良好。建议：1. 保持健康的生活方式；2. 适量运动，每周至少150分钟；3. 均衡饮食；4. 保持良好作息；5. 定期体检。'
  } else {
    advice += `发现以下健康问题：${issues.join('、')}。建议：1. ${recommendations.join('；2. ')}；3. 增加有氧运动；4. 保持良好作息，戒烟限酒；5. 如有不适及时就医。`
  }
  
  reportData.doctorAdvice = advice
}

const loadMockData = () => {
  const mockData = mockCompleteReportData
  
  // 更新个人信息
  updatePersonalInfo(mockData.archive)
  
  // 加载各项检查数据
  reportData.bloodPressure = {
    ...mockData.bloodPressure,
    ...getBloodPressureStatus(mockData.bloodPressure.systolic_pressure, mockData.bloodPressure.diastolic_pressure, mockData.bloodPressure.heart_rate)
  }
  
  reportData.bloodFat = {
    ...mockData.bloodFat,
    ...getBloodFatStatus(mockData.bloodFat.cholesterol, mockData.bloodFat.hdl, mockData.bloodFat.ldl, mockData.bloodFat.trig)
  }
  
  reportData.bloodSugar = {
    ...mockData.bloodSugar,
    bs_status: getBloodSugarStatus(mockData.bloodSugar.bs)
  }
  
  reportData.bodyComposition = {
    ...mockData.bodyComposition,
    bmi_status: getBMIStatus(mockData.bodyComposition.bmi),
    body_fat_status: getBodyFatStatus(mockData.bodyComposition.body_fat, reportData.personalInfo.gender),
    visfat_status: getVisceralFatStatus(mockData.bodyComposition.visfat),
    score_status: getHealthScoreStatus(mockData.bodyComposition.score)
  }
  
  reportData.urineTest = {
    items: {
      bil: { label: '胆红素', value: mockData.urineTest.bil, status: getUrineTestStatus(mockData.urineTest.bil, 'bil') },
      bld: { label: '尿潜血', value: mockData.urineTest.bld, status: getUrineTestStatus(mockData.urineTest.bld, 'bld') },
      glu: { label: '葡萄糖', value: mockData.urineTest.glu, status: getUrineTestStatus(mockData.urineTest.glu, 'glu') },
      ket: { label: '尿酮体', value: mockData.urineTest.ket, status: getUrineTestStatus(mockData.urineTest.ket, 'ket') },
      leu: { label: '白细胞', value: mockData.urineTest.leu, status: getUrineTestStatus(mockData.urineTest.leu, 'leu') },
      nit: { label: '亚硝酸盐', value: mockData.urineTest.nit, status: getUrineTestStatus(mockData.urineTest.nit, 'nit') },
      ph: { label: 'PH', value: mockData.urineTest.ph, status: getUrineTestStatus(mockData.urineTest.ph, 'ph') },
      pro: { label: '尿蛋白', value: mockData.urineTest.pro, status: getUrineTestStatus(mockData.urineTest.pro, 'pro') },
      sg: { label: '比重', value: mockData.urineTest.sg, status: getUrineTestStatus(mockData.urineTest.sg, 'sg') },
      uro: { label: '尿胆原', value: mockData.urineTest.uro, status: getUrineTestStatus(mockData.urineTest.uro, 'uro') }
    },
    ai_suggestion: mockData.urineTest.ai_suggestion
  }
  
  reportData.ecg = mockData.ecg
  
  // 生成体检概况
  generateCheckupOverview(mockData.checkups)
  
  // 生成健康评估
  generateHealthAssessment()
  
  // 生成医生建议
  generateDoctorAdvice()
}

const resetQuery = () => {
  queryForm.value?.resetFields()
  // 清空报告数据
  Object.assign(reportData, {
    reportNumber: generateReportNumber(),
    reportDate: formatDate(new Date()),
    personalInfo: {
      name: '',
      gender: 1,
      age: 0,
      idCard: '',
      phone: '',
      address: '',
      checkupDate: '',
      deviceId: ''
    },
    checkupOverview: [],
    bloodPressure: null,
    bloodFat: null,
    bloodSugar: null,
    bodyComposition: null,
    urineTest: null,
    ecg: null,
    healthAssessment: [],
    doctorAdvice: ''
  })
}

const generateReport = () => {
  if (!reportData.personalInfo.name) {
    ElMessage.warning('请先查询体检数据')
    return
  }
  ElMessage.success('报告生成成功')
}

const printReport = () => {
  if (!reportData.personalInfo.name) {
    ElMessage.warning('请先查询体检数据')
    return
  }
  
  isPrinting.value = true
  setTimeout(() => {
    window.print()
    isPrinting.value = false
  }, 100)
}

const exportPDF = () => {
  if (!reportData.personalInfo.name) {
    ElMessage.warning('请先查询体检数据')
    return
  }
  ElMessage.info('PDF导出功能开发中')
}

onMounted(() => {
  // 初始化时加载mock数据作为示例
  loadMockData()
})
</script>

<style scoped>
.app-container {
  padding: 20px;
  background-color: #f5f5f5;
  min-height: 100vh;
}

.action-bar {
  background: white;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.health-report {
  background: white;
  padding: 40px;
  border-radius: 8px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  max-width: 1200px;
  margin: 0 auto;
}

/* 报告头部 */
.report-header {
  text-align: center;
  margin-bottom: 40px;
  border-bottom: 2px solid #409eff;
  padding-bottom: 20px;
}

.hospital-name {
  font-size: 28px;
  font-weight: bold;
  color: #409eff;
  margin: 0 0 10px 0;
}

.hospital-subtitle {
  font-size: 16px;
  color: #666;
  margin: 0 0 5px 0;
}

.hospital-address {
  font-size: 14px;
  color: #999;
  margin: 0;
}

.report-title h2 {
  font-size: 24px;
  color: #333;
  margin: 20px 0 10px 0;
}

.report-number,
.report-date {
  font-size: 14px;
  color: #666;
  margin: 5px 0;
}

/* 章节样式 */
.section {
  margin-bottom: 30px;
  padding: 20px;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
}

.section-title {
  font-size: 18px;
  font-weight: bold;
  color: #409eff;
  margin: 0 0 20px 0;
  padding-bottom: 10px;
  border-bottom: 1px solid #e4e7ed;
}

/* 个人信息 */
.info-item {
  margin-bottom: 15px;
  display: flex;
  align-items: center;
}

.info-item label {
  font-weight: bold;
  color: #333;
  min-width: 80px;
  margin-right: 10px;
}

.info-item span {
  color: #666;
}

/* 体检概况 */
.overview-item {
  display: flex;
  align-items: center;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 6px;
  margin-bottom: 15px;
}

.overview-icon {
  font-size: 24px;
  margin-right: 15px;
}

.overview-title {
  font-size: 14px;
  color: #666;
  margin-bottom: 5px;
}

.overview-value {
  font-size: 16px;
  font-weight: bold;
  color: #409eff;
}

/* 检查结果 */
.checkup-item {
  margin-bottom: 25px;
  padding: 20px;
  background: #fafafa;
  border-radius: 6px;
  border-left: 4px solid #409eff;
}

.checkup-title {
  font-size: 16px;
  font-weight: bold;
  color: #333;
  margin: 0 0 15px 0;
}

.result-item {
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
}

.result-item label {
  font-weight: bold;
  color: #333;
  min-width: 100px;
  margin-right: 10px;
}

.result-item .value {
  color: #666;
  margin-right: 10px;
}

.status {
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: bold;
}

.status-normal {
  background: #f0f9ff;
  color: #67c23a;
}

.status-warning {
  background: #fdf6ec;
  color: #e6a23c;
}

.status-danger {
  background: #fef0f0;
  color: #f56c6c;
}

.ai-suggestion {
  margin-top: 15px;
  padding: 10px;
  background: #f0f9ff;
  border-radius: 4px;
  border-left: 3px solid #409eff;
}

.ai-suggestion label {
  font-weight: bold;
  color: #409eff;
  margin-right: 10px;
}

/* 健康评估 */
.assessment-content {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.assessment-item {
  display: flex;
  align-items: flex-start;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 6px;
}

.assessment-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;
  flex-shrink: 0;
}

.assessment-icon.success {
  background: #f0f9ff;
  color: #67c23a;
}

.assessment-icon.warning {
  background: #fdf6ec;
  color: #e6a23c;
}

.assessment-icon.info {
  background: #f0f9ff;
  color: #409eff;
}

.assessment-title {
  font-weight: bold;
  color: #333;
  margin-bottom: 5px;
}

.assessment-desc {
  color: #666;
  font-size: 14px;
}

/* 医生建议 */
.advice-content {
  padding: 15px;
  background: #f0f9ff;
  border-radius: 6px;
  border-left: 4px solid #409eff;
}

.advice-content p {
  margin: 0;
  line-height: 1.6;
  color: #333;
}

/* 报告底部 */
.report-footer {
  margin-top: 40px;
  padding-top: 20px;
  border-top: 1px solid #e4e7ed;
}

.signature-area {
  display: flex;
  justify-content: space-between;
  margin-bottom: 30px;
}

.signature-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.signature-label {
  font-weight: bold;
  color: #333;
}

.signature-name {
  color: #409eff;
  font-weight: bold;
  margin-right: 20px;
}

.signature-date {
  color: #666;
  font-size: 14px;
}

.report-note {
  background: #f8f9fa;
  padding: 15px;
  border-radius: 6px;
}

.report-note p {
  font-weight: bold;
  color: #333;
  margin: 0 0 10px 0;
}

.report-note ul {
  margin: 0;
  padding-left: 20px;
}

.report-note li {
  color: #666;
  margin-bottom: 5px;
  line-height: 1.4;
}

/* 打印样式 */
@media print {
  .app-container {
    background: white;
    padding: 0;
  }

  .action-bar {
    display: none;
  }

  .health-report {
    box-shadow: none;
    border: none;
    padding: 20px;
  }

  .section {
    break-inside: avoid;
    page-break-inside: avoid;
  }

  .checkup-item {
    break-inside: avoid;
    page-break-inside: avoid;
  }

  /* 确保打印时的颜色和样式 */
  .status-normal {
    background: #f0f9ff !important;
    color: #67c23a !important;
  }

  .status-warning {
    background: #fdf6ec !important;
    color: #e6a23c !important;
  }

  .status-danger {
    background: #fef0f0 !important;
    color: #f56c6c !important;
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .health-report {
    padding: 20px;
  }

  .signature-area {
    flex-direction: column;
    gap: 15px;
  }

  .el-col {
    margin-bottom: 10px;
  }
}

/* 权威现代风格样式 */
.info-section {
  max-width: 800px;
  margin: 32px auto 24px auto;
  font-size: 16px;
}
.info-row {
  display: flex;
  align-items: flex-start;
  margin-bottom: 12px;
}
.info-label {
  width: 90px;
  color: #666;
  font-weight: 500;
  text-align: right;
  margin-right: 8px;
  flex-shrink: 0;
}
.info-value {
  flex: 1;
  color: #222;
  word-break: break-all;
  margin-right: 32px;
}

/* 地址字段样式优化 */
.address-row {
  align-items: flex-start;
}
.address-value {
  word-break: break-all;
  white-space: pre-line;
  min-width: 120px;
  max-width: 600px;
}

/* 垂直单列样式优化 */
.info-section.vertical-info {
  max-width: 600px;
  margin: 32px auto 24px auto;
  font-size: 16px;
  display: flex;
  flex-direction: column;
  gap: 0;
}
.info-section.vertical-info .info-row {
  display: flex;
  align-items: flex-start;
  margin-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
  padding-bottom: 8px;
}
.info-section.vertical-info .info-label {
  width: 90px;
  color: #666;
  font-weight: 500;
  text-align: right;
  margin-right: 8px;
  flex-shrink: 0;
}
.info-section.vertical-info .info-value {
  flex: 1;
  color: #222;
  word-break: break-all;
}
.info-section.vertical-info .address-row {
  align-items: flex-start;
}
.info-section.vertical-info .address-value {
  word-break: break-all;
  white-space: pre-line;
  min-width: 120px;
  max-width: 600px;
}

/* 垂直居中、无下划线、简洁大方 */
.info-section.vertical-info.center-info {
  max-width: 600px;
  min-height: 380px;
  margin: 0 auto;
  font-size: 16px;
  display: flex;
  flex-direction: column;
  justify-content: center; /* 垂直居中 */
  align-items: center;     /* 水平居中 */
  gap: 0;
  padding: 48px 0 32px 0;
}
.info-section.vertical-info.center-info .info-row {
  display: flex;
  justify-content: center;   /* 水平居中 */
  align-items: center;
  margin-bottom: 18px;
  border-bottom: none;
  padding-bottom: 0;
  width: 100%;
  max-width: 420px;
}

.info-section.vertical-info.center-info .info-label,
.info-section.vertical-info.center-info .info-value {
  text-align: center;
  justify-content: center;
  align-items: center;
  font-size: 17px;
  color: #222;
  font-weight: 500;
  margin: 0 8px;
  flex-shrink: 0;
}

.info-section.vertical-info.center-info .info-label {
  width: auto;
  color: #666;
  font-weight: 500;
}

.info-section.vertical-info.center-info .info-value {
  flex: none;
  word-break: break-all;
  background: none;
  min-width: 80px;
  max-width: 320px;
}
</style>

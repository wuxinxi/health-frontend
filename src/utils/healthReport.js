/**
 * 健康报告数据处理工具
 */

// 血压状态判断
export function getBloodPressureStatus(systolic, diastolic, heartRate) {
  const systolicStatus = getSystolicStatus(systolic)
  const diastolicStatus = getDiastolicStatus(diastolic)
  const heartRateStatus = getHeartRateStatus(heartRate)
  
  return {
    systolic_status: systolicStatus,
    diastolic_status: diastolicStatus,
    heart_rate_status: heartRateStatus
  }
}

// 收缩压状态
function getSystolicStatus(value) {
  if (value < 90) return '偏低'
  if (value >= 90 && value < 120) return '正常'
  if (value >= 120 && value < 140) return '正常偏高'
  if (value >= 140 && value < 160) return '轻度高血压'
  if (value >= 160 && value < 180) return '中度高血压'
  return '重度高血压'
}

// 舒张压状态
function getDiastolicStatus(value) {
  if (value < 60) return '偏低'
  if (value >= 60 && value < 80) return '正常'
  if (value >= 80 && value < 90) return '正常偏高'
  if (value >= 90 && value < 100) return '轻度高血压'
  if (value >= 100 && value < 110) return '中度高血压'
  return '重度高血压'
}

// 心率状态
function getHeartRateStatus(value) {
  if (value < 60) return '偏低'
  if (value >= 60 && value <= 100) return '正常'
  return '偏高'
}

// 血脂状态判断
export function getBloodFatStatus(cholesterol, hdl, ldl, trig) {
  return {
    cholesterol_status: getCholesterolStatus(cholesterol),
    hdl_status: getHDLStatus(hdl),
    ldl_status: getLDLStatus(ldl),
    trig_status: getTrigStatus(trig)
  }
}

// 总胆固醇状态
function getCholesterolStatus(value) {
  if (value < 5.2) return '正常'
  if (value >= 5.2 && value < 6.2) return '偏高'
  return '高胆固醇'
}

// HDL状态
function getHDLStatus(value) {
  if (value >= 1.04) return '正常'
  return '偏低'
}

// LDL状态
function getLDLStatus(value) {
  if (value < 3.4) return '正常'
  if (value >= 3.4 && value < 4.1) return '偏高'
  return '高LDL'
}

// 甘油三酯状态
function getTrigStatus(value) {
  if (value < 1.7) return '正常'
  if (value >= 1.7 && value < 2.3) return '偏高'
  return '高甘油三酯'
}

// 血糖状态判断
export function getBloodSugarStatus(value) {
  if (value < 3.9) return '偏低'
  if (value >= 3.9 && value < 6.1) return '正常'
  if (value >= 6.1 && value < 7.0) return '偏高'
  return '糖尿病风险'
}

// BMI状态判断
export function getBMIStatus(bmi) {
  if (bmi < 18.5) return '偏瘦'
  if (bmi >= 18.5 && bmi < 24) return '正常'
  if (bmi >= 24 && bmi < 28) return '超重'
  return '肥胖'
}

// 体脂率状态判断
export function getBodyFatStatus(value, gender) {
  if (gender === 1) { // 男性
    if (value < 10) return '偏低'
    if (value >= 10 && value <= 20) return '正常'
    if (value > 20 && value <= 25) return '偏高'
    return '肥胖'
  } else { // 女性
    if (value < 18) return '偏低'
    if (value >= 18 && value <= 28) return '正常'
    if (value > 28 && value <= 35) return '偏高'
    return '肥胖'
  }
}

// 内脏脂肪状态判断
export function getVisceralFatStatus(value) {
  if (value <= 9) return '正常'
  if (value >= 10 && value <= 14) return '偏高'
  return '高内脏脂肪'
}

// 健康评分状态判断
export function getHealthScoreStatus(value) {
  if (value >= 90) return '优秀'
  if (value >= 80 && value < 90) return '良好'
  if (value >= 70 && value < 80) return '一般'
  if (value >= 60 && value < 70) return '较差'
  return '差'
}

// 尿常规状态判断
export function getUrineTestStatus(value, type) {
  const normalValues = {
    bil: ['阴性(-)'],
    bld: ['阴性(-)'],
    glu: ['阴性(-)'],
    ket: ['阴性(-)'],
    leu: ['阴性(-)'],
    nit: ['阴性(-)'],
    ph: ['5.0', '6.0', '6.5', '7.0', '7.5', '8.0'],
    pro: ['阴性(-)'],
    sg: ['1.010', '1.015', '1.020', '1.025', '1.030'],
    uro: ['3.2', '16', '阴性(-)']
  }
  
  const normal = normalValues[type] || []
  return normal.includes(value) ? '正常' : '异常'
}

// 生成报告编号
export function generateReportNumber() {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
  return `HC${year}${month}${day}${random}`
}

// 格式化日期
export function formatDate(date) {
  if (!date) return ''
  const d = new Date(date)
  return d.toISOString().split('T')[0]
}

// 计算年龄
export function calculateAge(birthday) {
  if (!birthday) return 0
  const birthDate = new Date(birthday)
  const today = new Date()
  let age = today.getFullYear() - birthDate.getFullYear()
  const monthDiff = today.getMonth() - birthDate.getMonth()
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--
  }
  
  return age
}

// 获取状态样式类
export function getStatusClass(status) {
  switch (status) {
    case '正常':
    case '良好':
    case '优秀':
      return 'status-normal'
    case '偏高':
    case '偏低':
    case '异常':
    case '一般':
      return 'status-warning'
    case '严重':
    case '较差':
    case '差':
    case '肥胖':
    case '高胆固醇':
    case '高LDL':
    case '高甘油三酯':
    case '糖尿病风险':
    case '高内脏脂肪':
      return 'status-danger'
    default:
      return 'status-normal'
  }
}

// 合并体检数据
export function mergeCheckupData(checkupRecords) {
  const result = {
    bloodPressure: null,
    bloodFat: null,
    bloodSugar: null,
    bodyComposition: null,
    urineTest: null,
    ecg: null,
    bloodOxygen: null,
    temperature: null,
    vision: null,
    waistHip: null,
    hemoglobin: null,
    uricAcid: null,
    cholesterol: null,
    scl90: null,
    tcm: null,
    aiDiagnosis: null
  }
  
  checkupRecords.forEach(record => {
    switch (record.check_type) {
      case 'BP':
        result.bloodPressure = record
        break
      case 'BF':
        result.bloodFat = record
        break
      case 'BG':
        result.bloodSugar = record
        break
      case 'RTCF':
        result.bodyComposition = record
        break
      case 'UE':
        result.urineTest = record
        break
      case 'ECG':
        result.ecg = record
        break
      case 'BO':
        result.bloodOxygen = record
        break
      case 'AH':
        result.temperature = record
        break
      case 'VISION':
        result.vision = record
        break
      case 'WAIST':
        result.waistHip = record
        break
      case 'XHDB':
        result.hemoglobin = record
        break
      case 'UA':
        result.uricAcid = record
        break
      case 'CHO':
        result.cholesterol = record
        break
      case 'SCL90':
        result.scl90 = record
        break
      case 'ZYTZBS':
        result.tcm = record
        break
      case 'DIAGNOSIS':
        result.aiDiagnosis = record
        break
    }
  })
  
  return result
} 
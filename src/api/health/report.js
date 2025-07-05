import request from '@/utils/request'

// 获取健康报告数据
export function getHealthReport(params) {
  return request({
    url: '/health/report/data',
    method: 'get',
    params
  })
}

// 获取用户档案信息
export function getArchiveInfo(archiveId) {
  return request({
    url: `/health/archive/${archiveId}`,
    method: 'get'
  })
}

// 获取体检记录
export function getCheckupRecords(params) {
  return request({
    url: '/health/checkups',
    method: 'get',
    params
  })
}

// 获取血压数据
export function getBloodPressureData(checkupId) {
  return request({
    url: `/health/bp/${checkupId}`,
    method: 'get'
  })
}

// 获取血脂数据
export function getBloodFatData(checkupId) {
  return request({
    url: `/health/bf/${checkupId}`,
    method: 'get'
  })
}

// 获取血糖数据
export function getBloodSugarData(checkupId) {
  return request({
    url: `/health/bs/${checkupId}`,
    method: 'get'
  })
}

// 获取人体成分数据
export function getBodyCompositionData(checkupId) {
  return request({
    url: `/health/rtcf/${checkupId}`,
    method: 'get'
  })
}

// 获取尿常规数据
export function getUrineTestData(checkupId) {
  return request({
    url: `/health/ue/${checkupId}`,
    method: 'get'
  })
}

// 获取心电图数据
export function getECGData(checkupId) {
  return request({
    url: `/health/ecg/${checkupId}`,
    method: 'get'
  })
}

// 获取血氧数据
export function getBloodOxygenData(checkupId) {
  return request({
    url: `/health/bo/${checkupId}`,
    method: 'get'
  })
}

// 获取体温数据
export function getTemperatureData(checkupId) {
  return request({
    url: `/health/temperature/${checkupId}`,
    method: 'get'
  })
}

// 获取视力数据
export function getVisionData(checkupId) {
  return request({
    url: `/health/vision/${checkupId}`,
    method: 'get'
  })
}

// 获取腰臀比数据
export function getWaistHipData(checkupId) {
  return request({
    url: `/health/waist-hip/${checkupId}`,
    method: 'get'
  })
}

// 获取血红蛋白数据
export function getHemoglobinData(checkupId) {
  return request({
    url: `/health/hemoglobin/${checkupId}`,
    method: 'get'
  })
}

// 获取尿酸数据
export function getUricAcidData(checkupId) {
  return request({
    url: `/health/ua/${checkupId}`,
    method: 'get'
  })
}

// 获取胆固醇数据
export function getCholesterolData(checkupId) {
  return request({
    url: `/health/cholesterol/${checkupId}`,
    method: 'get'
  })
}

// 获取SCL90心理测试数据
export function getSCL90Data(checkupId) {
  return request({
    url: `/health/scl90/${checkupId}`,
    method: 'get'
  })
}

// 获取中医体质辨识数据
export function getTCMData(checkupId) {
  return request({
    url: `/health/tcm/${checkupId}`,
    method: 'get'
  })
}

// 获取AI望颜观舌数据
export function getAIDiagnosisData(checkupId) {
  return request({
    url: `/health/ai-diagnosis/${checkupId}`,
    method: 'get'
  })
}

// 生成报告
export function generateReport(data) {
  return request({
    url: '/health/report/generate',
    method: 'post',
    data
  })
}

// 导出PDF
export function exportReportPDF(params) {
  return request({
    url: '/health/report/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
} 
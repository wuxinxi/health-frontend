import request from '@/utils/request'

// 查询AI 望颜观舌列表
export function listDiagnosis(query) {
  return request({
    url: '/health/diagnosis/list',
    method: 'get',
    params: query
  })
}

// 查询AI 望颜观舌详细
export function getDiagnosis(recordId) {
  return request({
    url: '/health/diagnosis/' + recordId,
    method: 'get'
  })
}

// 新增AI 望颜观舌
export function addDiagnosis(data) {
  return request({
    url: '/health/diagnosis',
    method: 'post',
    data: data
  })
}

// 修改AI 望颜观舌
export function updateDiagnosis(data) {
  return request({
    url: '/health/diagnosis',
    method: 'put',
    data: data
  })
}

// 删除AI 望颜观舌
export function delDiagnosis(recordId) {
  return request({
    url: '/health/diagnosis/' + recordId,
    method: 'delete'
  })
}


// 查询最近的 10次记录
export function getListByLatest(query) {
  return request({
    url: '/health/diagnosis/latest/list',
    method: 'get',
    params: query
  })
}

// 查询详细
export function getInfoByCheckupId(checkupId) {
  return request({
    url: `/health/diagnosis/info?checkupId=${checkupId}`,
    method: 'get'
  })
}
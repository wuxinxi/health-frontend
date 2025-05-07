import request from '@/utils/request'

// 查询血红蛋白列表
export function listHemoglobin(query) {
  return request({
    url: '/health/hemoglobin/list',
    method: 'get',
    params: query
  })
}

// 查询最近的血红蛋白记录列表
export function listHemoglobinByLatest(query) {
  return request({
    url: '/health/hemoglobin/latest/list',
    method: 'get',
    params: query
  })
}

// 查询血红蛋白详细
export function getHemoglobin(recordId) {
  return request({
    url: '/health/hemoglobin/' + recordId,
    method: 'get'
  })
}

// 根据体检ID查询血红蛋白详细
export function getHemoglobinByCheckupId(checkupId) {
  return request({
    url: `/health/hemoglobin/info?checkupId=${checkupId}`,
    method: 'get'
  })
}

// 新增血红蛋白
export function addHemoglobin(data) {
  return request({
    url: '/health/hemoglobin',
    method: 'post',
    data: data
  })
}

// 修改血红蛋白
export function updateHemoglobin(data) {
  return request({
    url: '/health/hemoglobin',
    method: 'put',
    data: data
  })
}

// 删除血红蛋白
export function delHemoglobin(recordId) {
  return request({
    url: '/health/hemoglobin/' + recordId,
    method: 'delete'
  })
}
import request from '@/utils/request'

// 查询血压列表
export function listBp(query) {
  return request({
    url: '/health/bp/list',
    method: 'get',
    params: query
  })
}

export function listBpByLatest(query) {
  return request({
    url: '/health/bp/latest/list',
    method: 'get',
    params: query
  })
}

// 查询血压详细
export function getBp(recordId) {
  return request({
    url: '/health/bp/' + recordId,
    method: 'get'
  })
}

// 查询血压详细
export function getBpByCheckupId(checkupId) {
  return request({
    url: `/health/bp/info?checkupId=${checkupId}`,
    method: 'get'
  })
}

// 新增血压
export function addBp(data) {
  return request({
    url: '/health/bp',
    method: 'post',
    data: data
  })
}

// 修改血压
export function updateBp(data) {
  return request({
    url: '/health/bp',
    method: 'put',
    data: data
  })
}

// 删除血压
export function delBp(recordId) {
  return request({
    url: '/health/bp/' + recordId,
    method: 'delete'
  })
}

// 血压异常列表
export function getBpAbnormal() {
  return request({
    url: '/health/bp/abnormal/list',
    method: 'get'
  })
}

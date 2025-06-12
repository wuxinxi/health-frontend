import request from '@/utils/request'

// 查询SCL90列表
export function listScl90(query) {
  return request({
    url: '/health/scl90/list',
    method: 'get',
    params: query
  })
}

// 查询SCL90详细
export function getScl90(recordId) {
  return request({
    url: '/health/scl90/' + recordId,
    method: 'get'
  })
}

// 新增SCL90
export function addScl90(data) {
  return request({
    url: '/health/scl90',
    method: 'post',
    data: data
  })
}

// 修改SCL90
export function updateScl90(data) {
  return request({
    url: '/health/scl90',
    method: 'put',
    data: data
  })
}

// 删除SCL90
export function delScl90(recordId) {
  return request({
    url: '/health/scl90/' + recordId,
    method: 'delete'
  })
}


// 查询最近的 10次记录
export function getListByLatest(query) {
  return request({
    url: '/health/scl90/latest/list',
    method: 'get',
    params: query
  })
}

// 查询详细
export function getInfoByCheckupId(checkupId) {
  return request({
    url: `/health/scl90/info?checkupId=${checkupId}`,
    method: 'get'
  })
}
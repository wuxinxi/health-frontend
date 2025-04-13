import request from '@/utils/request'

// 查询体温列表
export function listTemperature(query) {
  return request({
    url: '/health/temperature/list',
    method: 'get',
    params: query
  })
}

// 查询体温详细
export function getTemperature(recordId) {
  return request({
    url: '/health/temperature/' + recordId,
    method: 'get'
  })
}

// 新增体温
export function addTemperature(data) {
  return request({
    url: '/health/temperature',
    method: 'post',
    data: data
  })
}

// 修改体温
export function updateTemperature(data) {
  return request({
    url: '/health/temperature',
    method: 'put',
    data: data
  })
}

// 删除体温
export function delTemperature(recordId) {
  return request({
    url: '/health/temperature/' + recordId,
    method: 'delete'
  })
}

// 查询最近的 10次记录
export function getListByLatest(query) {
  return request({
    url: '/health/temperature/latest/list',
    method: 'get',
    params: query
  })
}

// 查询详细
export function getInfoByCheckupId(checkupId) {
  return request({
    url: `/health/temperature/info?checkupId=${checkupId}`,
    method: 'get'
  })
}
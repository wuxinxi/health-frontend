import request from '@/utils/request'

// 查询血氧列表
export function listSpo2(query) {
  return request({
    url: '/health/spo2/list',
    method: 'get',
    params: query
  })
}

// 查询血氧详细
export function getSpo2(recordId) {
  return request({
    url: '/health/spo2/' + recordId,
    method: 'get'
  })
}

// 新增血氧
export function addSpo2(data) {
  return request({
    url: '/health/spo2',
    method: 'post',
    data: data
  })
}

// 修改血氧
export function updateSpo2(data) {
  return request({
    url: '/health/spo2',
    method: 'put',
    data: data
  })
}

// 删除血氧
export function delSpo2(recordId) {
  return request({
    url: '/health/spo2/' + recordId,
    method: 'delete'
  })
}


// 查询最近的 10次记录
export function getListByLatest(query) {
  return request({
    url: '/health/spo2/latest/list',
    method: 'get',
    params: query
  })
}

// 查询详细
export function getInfoByCheckupId(checkupId) {
  return request({
    url: `/health/spo2/info?checkupId=${checkupId}`,
    method: 'get'
  })
}
import request from '@/utils/request'

// 查询血脂列表
export function listBf(query) {
  return request({
    url: '/health/bf/list',
    method: 'get',
    params: query
  })
}

// 查询血脂详细
export function getBf(recordId) {
  return request({
    url: '/health/bf/' + recordId,
    method: 'get'
  })
}

// 新增血脂
export function addBf(data) {
  return request({
    url: '/health/bf',
    method: 'post',
    data: data
  })
}

// 修改血脂
export function updateBf(data) {
  return request({
    url: '/health/bf',
    method: 'put',
    data: data
  })
}

// 删除血脂
export function delBf(recordId) {
  return request({
    url: '/health/bf/' + recordId,
    method: 'delete'
  })
}


// 查询最近的 10次记录
export function getListByLatest(query) {
  return request({
    url: '/health/bf/latest/list',
    method: 'get',
    params: query
  })
}

// 查询详细
export function getInfoByCheckupId(checkupId) {
  return request({
    url: `/health/bf/info?checkupId=${checkupId}`,
    method: 'get'
  })
}
import request from '@/utils/request'

// 查询肺功能列表
export function listLung(query) {
  return request({
    url: '/health/lung/list',
    method: 'get',
    params: query
  })
}

// 查询肺功能详细
export function getLung(recordId) {
  return request({
    url: '/health/lung/' + recordId,
    method: 'get'
  })
}

// 新增肺功能
export function addLung(data) {
  return request({
    url: '/health/lung',
    method: 'post',
    data: data
  })
}

// 修改肺功能
export function updateLung(data) {
  return request({
    url: '/health/lung',
    method: 'put',
    data: data
  })
}

// 删除肺功能
export function delLung(recordId) {
  return request({
    url: '/health/lung/' + recordId,
    method: 'delete'
  })
}


// 查询最近的 10次记录
export function getListByLatest(query) {
  return request({
    url: '/health/lung/latest/list',
    method: 'get',
    params: query
  })
}

// 查询详细
export function getInfoByCheckupId(checkupId) {
  return request({
    url: `/health/lung/info?checkupId=${checkupId}`,
    method: 'get'
  })
}
import request from '@/utils/request'

// 查询中医体质辨识列表
export function listTcm(query) {
  return request({
    url: '/health/tcm_ci/list',
    method: 'get',
    params: query
  })
}

// 查询中医体质辨识详细
export function getTcm(recordId) {
  return request({
    url: '/health/tcm_ci/' + recordId,
    method: 'get'
  })
}

// 新增中医体质辨识
export function addTcm(data) {
  return request({
    url: '/health/tcm_ci',
    method: 'post',
    data: data
  })
}

// 修改中医体质辨识
export function updateTcm(data) {
  return request({
    url: '/health/tcm_ci',
    method: 'put',
    data: data
  })
}

// 删除中医体质辨识
export function delTcm(recordId) {
  return request({
    url: '/health/tcm_ci/' + recordId,
    method: 'delete'
  })
}


// 查询最近的 10次记录
export function getListByLatest(query) {
  return request({
    url: '/health/tcm_ci/latest/list',
    method: 'get',
    params: query
  })
}

// 查询详细
export function getInfoByCheckupId(checkupId) {
  return request({
    url: `/health/tcm_ci/info?checkupId=${checkupId}`,
    method: 'get'
  })
}
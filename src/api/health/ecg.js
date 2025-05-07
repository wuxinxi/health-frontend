import request from '@/utils/request'

// 查询心电图列表
export function listEcg(query) {
  return request({
    url: '/health/ecg/list',
    method: 'get',
    params: query
  })
}

// 查询最近的心电图记录列表
export function getListByLatest(query) {
  return request({
    url: '/health/ecg/latest/list',
    method: 'get',
    params: query
  })
}

// 查询心电图详细
export function getEcg(recordId) {
  return request({
    url: '/health/ecg/' + recordId,
    method: 'get'
  })
}

// 根据体检ID查询心电图详细
export function getInfoByCheckupId(checkupId) {
  return request({
    url: `/health/ecg/info?checkupId=${checkupId}`,
    method: 'get'
  })
}

// 新增心电图
export function addEcg(data) {
  return request({
    url: '/health/ecg',
    method: 'post',
    data: data
  })
}

// 修改心电图
export function updateEcg(data) {
  return request({
    url: '/health/ecg',
    method: 'put',
    data: data
  })
}

// 删除心电图
export function delEcg(recordId) {
  return request({
    url: '/health/ecg/' + recordId,
    method: 'delete'
  })
}
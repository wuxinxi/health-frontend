import request from '@/utils/request'

// 查询视力列表
export function listVision(query) {
  return request({
    url: '/health/vision/list',
    method: 'get',
    params: query
  })
}

// 查询视力详细
export function getVision(recordId) {
  return request({
    url: '/health/vision/' + recordId,
    method: 'get'
  })
}

// 新增视力
export function addVision(data) {
  return request({
    url: '/health/vision',
    method: 'post',
    data: data
  })
}

// 修改视力
export function updateVision(data) {
  return request({
    url: '/health/vision',
    method: 'put',
    data: data
  })
}

// 删除视力
export function delVision(recordId) {
  return request({
    url: '/health/vision/' + recordId,
    method: 'delete'
  })
}


// 查询最近的 10次记录
export function getListByLatest(query) {
  return request({
    url: '/health/vision/latest/list',
    method: 'get',
    params: query
  })
}

// 查询详细
export function getInfoByCheckupId(checkupId) {
  return request({
    url: `/health/vision/info?checkupId=${checkupId}`,
    method: 'get'
  })
}
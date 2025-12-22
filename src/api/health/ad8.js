import request from '@/utils/request'

// 查询AD8初筛列表
export function listAd8(query) {
  return request({
    url: '/health/ad8/list',
    method: 'get',
    params: query
  })
}

// 查询AD8初筛详细
export function getAd8(recordId) {
  return request({
    url: '/health/ad8/' + recordId,
    method: 'get'
  })
}

// 新增AD8初筛
export function addAd8(data) {
  return request({
    url: '/health/ad8',
    method: 'post',
    data: data
  })
}

// 修改AD8初筛
export function updateAd8(data) {
  return request({
    url: '/health/ad8',
    method: 'put',
    data: data
  })
}

// 删除AD8初筛
export function delAd8(recordId) {
  return request({
    url: '/health/ad8/' + recordId,
    method: 'delete'
  })
}


// 查询最近的 10次记录
export function getListByLatest(query) {
  return request({
    url: '/health/ad8/latest/list',
    method: 'get',
    params: query
  })
}

// 查询详细
export function getInfoByCheckupId(checkupId) {
  return request({
    url: `/health/ad8/info?checkupId=${checkupId}`,
    method: 'get'
  })
}
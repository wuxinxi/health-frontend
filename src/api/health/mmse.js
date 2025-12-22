import request from '@/utils/request'

// 查询MMSE复筛列表
export function listMmse(query) {
  return request({
    url: '/health/mmse/list',
    method: 'get',
    params: query
  })
}

// 查询MMSE复筛详细
export function getMmse(recordId) {
  return request({
    url: '/health/mmse/' + recordId,
    method: 'get'
  })
}

// 新增MMSE复筛
export function addMmse(data) {
  return request({
    url: '/health/mmse',
    method: 'post',
    data: data
  })
}

// 修改MMSE复筛
export function updateMmse(data) {
  return request({
    url: '/health/mmse',
    method: 'put',
    data: data
  })
}

// 删除MMSE复筛
export function delMmse(recordId) {
  return request({
    url: '/health/mmse/' + recordId,
    method: 'delete'
  })
}


// 查询最近的 10次记录
export function getListByLatest(query) {
  return request({
    url: '/health/mmse/latest/list',
    method: 'get',
    params: query
  })
}

// 查询详细
export function getInfoByCheckupId(checkupId) {
  return request({
    url: `/health/mmse/info?checkupId=${checkupId}`,
    method: 'get'
  })
}
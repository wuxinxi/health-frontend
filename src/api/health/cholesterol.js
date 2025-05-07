import request from '@/utils/request'

// 查询胆固醇检查记录列表
export function listCholesterol(query) {
  return request({
    url: '/health/cholesterol/list',
    method: 'get',
    params: query
  })
}

// 查询胆固醇检查记录详细
export function getCholesterol(recordId) {
  return request({
    url: '/health/cholesterol/' + recordId,
    method: 'get'
  })
}


// 查询最近的 10次记录
export function getListByLatest(query) {
  return request({
    url: '/health/cholesterol/latest/list',
    method: 'get',
    params: query
  })
}

// 查询详细
export function getInfoByCheckupId(checkupId) {
  return request({
    url: `/health/cholesterol/info?checkupId=${checkupId}`,
    method: 'get'
  })
}
// 新增胆固醇检查记录
export function addCholesterol(data) {
  return request({
    url: '/health/cholesterol',
    method: 'post',
    data: data
  })
}

// 修改胆固醇检查记录
export function updateCholesterol(data) {
  return request({
    url: '/health/cholesterol',
    method: 'put',
    data: data
  })
}

// 删除胆固醇检查记录
export function delCholesterol(recordId) {
  return request({
    url: '/health/cholesterol/' + recordId,
    method: 'delete'
  })
}
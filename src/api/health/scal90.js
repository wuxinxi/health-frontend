import request from '@/utils/request'

// 查询SCL90评估详细
export function getScal90ByCheckupId(checkupId) {
  return request({
    url: '/health/scal90/' + checkupId,
    method: 'get'
  })
}

// 查询最新的SCL90评估列表
export function listScal90ByLatest(query) {
  return request({
    url: '/health/scal90/latest',
    method: 'get',
    params: query
  })
}

// 新增SCL90评估
export function addScal90(data) {
  return request({
    url: '/health/scal90',
    method: 'post',
    data: data
  })
}

// 修改SCL90评估
export function updateScal90(data) {
  return request({
    url: '/health/scal90',
    method: 'put',
    data: data
  })
}

// 删除SCL90评估
export function delScal90(id) {
  return request({
    url: '/health/scal90/' + id,
    method: 'delete'
  })
}
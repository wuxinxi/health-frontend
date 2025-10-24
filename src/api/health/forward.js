import request from '@/utils/request'

export function getForwardFailedList(query) {
  return request({
    url: '/health/forward/list',
    method: 'get',
    params: query
  })
}

export function exportForwardFailedList(query) {
  return request({
    url: '/health/forward/export',
    method: 'get',
    params: query
  })
}

// 删除
export function deleteForward(id) {
  return request({
    url: '/health/forward/' + id,
    method: 'delete'
  })
}

// 修改
export function updateForward(data) {
  return request({
    url: '/health/forward',
    method: 'put',
    data: data
  })
}

// 查询
export function getForward(id) {
  return request({
    url: '/health/forward/' + id,
    method: 'get'
  })
}

// 批量修改
export function batchEditForward(data) {
  return request({
    url: '/health/forward/batchEdit',
    method: 'post',
    data: data
  })
}

// 批量转发
export function batchForward(data) {
  return request({
    url: '/health/forward/batchForward',
    method: 'post',
    data: data
  })
}
import request from '@/utils/request'

// 查询尿酸列表
export function listUa(query) {
  return request({
    url: '/health/ua/list',
    method: 'get',
    params: query
  })
}

// 查询最近的尿酸记录列表
export function listUaByLatest(query) {
  return request({
    url: '/health/ua/latest/list',
    method: 'get',
    params: query
  })
}

// 查询尿酸详细
export function getUa(recordId) {
  return request({
    url: '/health/ua/' + recordId,
    method: 'get'
  })
}

// 根据体检ID查询尿酸详细
export function getUaByCheckupId(checkupId) {
  return request({
    url: `/health/ua/info?checkupId=${checkupId}`,
    method: 'get'
  })
}

// 新增尿酸
export function addUa(data) {
  return request({
    url: '/health/ua',
    method: 'post',
    data: data
  })
}

// 修改尿酸
export function updateUa(data) {
  return request({
    url: '/health/ua',
    method: 'put',
    data: data
  })
}

// 删除尿酸
export function delUa(recordId) {
  return request({
    url: '/health/ua/' + recordId,
    method: 'delete'
  })
}
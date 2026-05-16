import request from '@/utils/request'

// 查询AI智能模型字典列表
export function listModel(query) {
  return request({
    url: '/health/model/list',
    method: 'get',
    params: query
  })
}

// 查询AI智能模型字典详细
export function getModel(id) {
  return request({
    url: '/health/model/' + id,
    method: 'get'
  })
}

// 新增AI智能模型字典
export function addModel(data) {
  return request({
    url: '/health/model',
    method: 'post',
    data: data
  })
}

// 修改AI智能模型字典
export function updateModel(data) {
  return request({
    url: '/health/model',
    method: 'put',
    data: data
  })
}

// 删除AI智能模型字典
export function delModel(id) {
  return request({
    url: '/health/model/' + id,
    method: 'delete'
  })
}


// 查询最近的 10次记录
export function getListByLatest(query) {
  return request({
    url: '/health/model/latest/list',
    method: 'get',
    params: query
  })
}

// 查询详细
export function getInfoByCheckupId(checkupId) {
  return request({
    url: `/health/model/info?checkupId=${checkupId}`,
    method: 'get'
  })
}
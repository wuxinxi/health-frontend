import request from '@/utils/request'

// 查询AI智能助手全局配置列表
export function listConfig(query) {
  return request({
    url: '/health/config/list',
    method: 'get',
    params: query
  })
}

// 查询AI智能助手全局配置详细
export function getConfig(id) {
  return request({
    url: '/health/config/' + id,
    method: 'get'
  })
}

// 查询当前用户生效的AI智能助手配置
export function getActiveConfig() {
  return request({
    url: '/health/config/active',
    method: 'get'
  })
}

// 新增AI智能助手全局配置
export function addConfig(data) {
  return request({
    url: '/health/config',
    method: 'post',
    data: data
  })
}

// 修改AI智能助手全局配置
export function updateConfig(data) {
  return request({
    url: '/health/config',
    method: 'put',
    data: data
  })
}

// 删除AI智能助手全局配置
export function delConfig(id) {
  return request({
    url: '/health/config/' + id,
    method: 'delete'
  })
}


// 查询最近的 10次记录
export function getListByLatest(query) {
  return request({
    url: '/health/config/latest/list',
    method: 'get',
    params: query
  })
}

// 查询详细
export function getInfoByCheckupId(checkupId) {
  return request({
    url: `/health/config/info?checkupId=${checkupId}`,
    method: 'get'
  })
}

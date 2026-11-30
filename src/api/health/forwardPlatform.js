import request from '@/utils/request'

// 查询转发平台列表
export function listForwardPlatform(query) {
  return request({
    url: '/health/forwardPlatform/list',
    method: 'get',
    params: query
  })
}

// 获取启用中的转发平台下拉选项（不含密钥）
export function getForwardPlatformOptions() {
  return request({
    url: '/health/forwardPlatform/options',
    method: 'get'
  })
}

// 查询转发平台详情
export function getForwardPlatform(id) {
  return request({
    url: '/health/forwardPlatform/' + id,
    method: 'get'
  })
}

// 新增转发平台
export function addForwardPlatform(data) {
  return request({
    url: '/health/forwardPlatform',
    method: 'post',
    data: data
  })
}

// 修改转发平台
export function updateForwardPlatform(data) {
  return request({
    url: '/health/forwardPlatform',
    method: 'put',
    data: data
  })
}

// 删除转发平台
export function delForwardPlatform(ids) {
  return request({
    url: '/health/forwardPlatform/' + ids,
    method: 'delete'
  })
}

// 一键测试平台鉴权连通性
export function testForwardPlatformAuth(id) {
  return request({
    url: '/health/forwardPlatform/testAuth/' + id,
    method: 'post'
  })
}

import request from '@/utils/request'

// 查询用户档案列表
export function listArchive(query) {
  return request({
    url: '/health/archive/list',
    method: 'get',
    params: query
  })
}

// 查询用户档案详细(No permission)
export function getArchiveById(id) {
  return request({
    url: `/health/archive/info?id=${id}`,
    method: 'get'
  })
}

// 查询用户档案详细
export function getArchive(id) {
  return request({
    url: '/health/archive/' + id,
    method: 'get'
  })
}

// 新增用户档案
export function addArchive(data) {
  return request({
    url: '/health/archive',
    method: 'post',
    data: data
  })
}

// 修改用户档案
export function updateArchive(data) {
  return request({
    url: '/health/archive',
    method: 'put',
    data: data
  })
}

// 删除用户档案
export function delArchive(id) {
  return request({
    url: '/health/archive/' + id,
    method: 'delete'
  })
}

export function addArchiveDetail(data) {
  return request({
    url: '/health/manager/archive/addArchiveDetail',
    method: 'post',
    data: data
  })
}

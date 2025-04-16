import request from '@/utils/request'

// 查询用户档案详情列表
export function listDetail(query) {
  return request({
    url: '/health/archive_detail/list',
    method: 'get',
    params: query
  })
}

// 查询用户档案详情详细
export function getDetail(id) {
  return request({
    url: '/health/archive_detail/' + id,
    method: 'get'
  })
}

// 根据 ArchiveId 查询用户档案详情详细
export function getDetailByArchiveId(archiveId) {
  return request({
    url: '/health/archive_detail/info/' + archiveId,
    method: 'get'
  })
}

// 新增用户档案详情
export function addDetail(data) {
  return request({
    url: '/health/archive_detail',
    method: 'post',
    data: data
  })
}

// 修改用户档案详情
export function updateDetail(data) {
  return request({
    url: '/health/archive_detail',
    method: 'put',
    data: data
  })
}

// 删除用户档案详情
export function delDetail(id) {
  return request({
    url: '/health/archive_detail/' + id,
    method: 'delete'
  })
}
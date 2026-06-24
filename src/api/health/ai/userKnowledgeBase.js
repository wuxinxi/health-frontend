import request from '@/utils/request'

// 查询AI机构知识库授权列表
export function listUserKnowledgeBase(query) {
  return request({
    url: '/health/userKnowledgeBase/list',
    method: 'get',
    params: query
  })
}

// 查询AI机构知识库授权详细
export function getUserKnowledgeBase(id) {
  return request({
    url: '/health/userKnowledgeBase/' + id,
    method: 'get'
  })
}

// 新增AI机构知识库授权
export function addUserKnowledgeBase(data) {
  return request({
    url: '/health/userKnowledgeBase',
    method: 'post',
    data
  })
}

// 修改AI机构知识库授权
export function updateUserKnowledgeBase(data) {
  return request({
    url: '/health/userKnowledgeBase',
    method: 'put',
    data
  })
}

// 删除AI机构知识库授权
export function delUserKnowledgeBase(id) {
  return request({
    url: '/health/userKnowledgeBase/' + id,
    method: 'delete'
  })
}

import request from '@/utils/request'

// 查询AI知识库列表
export function listKnowledgeBase(query) {
  return request({
    url: '/health/knowledgeBase/list',
    method: 'get',
    params: query
  })
}

// 查询启用的AI知识库选项
export function listKnowledgeBaseOptions(query) {
  return request({
    url: '/health/knowledgeBase/options',
    method: 'get',
    params: query
  })
}

// 查询AI知识库详细
export function getKnowledgeBase(id) {
  return request({
    url: '/health/knowledgeBase/' + id,
    method: 'get'
  })
}

// 新增AI知识库
export function addKnowledgeBase(data) {
  return request({
    url: '/health/knowledgeBase',
    method: 'post',
    data
  })
}

// 修改AI知识库
export function updateKnowledgeBase(data) {
  return request({
    url: '/health/knowledgeBase',
    method: 'put',
    data
  })
}

// 删除AI知识库
export function delKnowledgeBase(id) {
  return request({
    url: '/health/knowledgeBase/' + id,
    method: 'delete'
  })
}

import request from '@/utils/request'

// 查询AI快捷指令模板列表
export function listPrompt(query) {
  return request({
    url: '/health/prompt/list',
    method: 'get',
    params: query
  })
}

// 查询AI快捷指令模板详细
export function getPrompt(id) {
  return request({
    url: '/health/prompt/' + id,
    method: 'get'
  })
}

// 新增AI快捷指令模板
export function addPrompt(data) {
  return request({
    url: '/health/prompt',
    method: 'post',
    data: data
  })
}

// 修改AI快捷指令模板
export function updatePrompt(data) {
  return request({
    url: '/health/prompt',
    method: 'put',
    data: data
  })
}

// 删除AI快捷指令模板
export function delPrompt(id) {
  return request({
    url: '/health/prompt/' + id,
    method: 'delete'
  })
}


// 查询最近的 10次记录
export function getListByLatest(query) {
  return request({
    url: '/health/prompt/latest/list',
    method: 'get',
    params: query
  })
}

// 查询详细
export function getInfoByCheckupId(checkupId) {
  return request({
    url: `/health/prompt/info?checkupId=${checkupId}`,
    method: 'get'
  })
}
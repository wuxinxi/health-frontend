import request from '@/utils/request'

// 查询腰臀比列表
export function listWhr(query) {
  return request({
    url: '/health/whr/list',
    method: 'get',
    params: query
  })
}

// 查询腰臀比详细
export function getWhr(recordId) {
  return request({
    url: '/health/whr/' + recordId,
    method: 'get'
  })
}

// 新增腰臀比
export function addWhr(data) {
  return request({
    url: '/health/whr',
    method: 'post',
    data: data
  })
}

// 修改腰臀比
export function updateWhr(data) {
  return request({
    url: '/health/whr',
    method: 'put',
    data: data
  })
}

// 删除腰臀比
export function delWhr(recordId) {
  return request({
    url: '/health/whr/' + recordId,
    method: 'delete'
  })
}


// 查询最近的 10次记录
export function getListByLatest(query) {
  return request({
    url: '/health/whr/latest/list',
    method: 'get',
    params: query
  })
}

// 查询详细
export function getInfoByCheckupId(checkupId) {
  return request({
    url: `/health/whr/info?checkupId=${checkupId}`,
    method: 'get'
  })
}
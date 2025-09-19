import request from '@/utils/request'

// 查询血糖列表
export function listBs(query) {
  return request({
    url: '/health/bs/list',
    method: 'get',
    params: query
  })
}

// 查询血糖详细
export function getBs(recordId) {
  return request({
    url: '/health/bs/' + recordId,
    method: 'get'
  })
}

// 新增血糖
export function addBs(data) {
  return request({
    url: '/health/bs',
    method: 'post',
    data: data
  })
}

// 修改血糖
export function updateBs(data) {
  return request({
    url: '/health/bs',
    method: 'put',
    data: data
  })
}

// 删除血糖
export function delBs(recordId) {
  return request({
    url: '/health/bs/' + recordId,
    method: 'delete'
  })
}


// 查询最近的 10次记录
export function getListByLatest(query) {
  return request({
    url: '/health/bs/latest/list',
    method: 'get',
    params: query
  })
}

// 查询详细
export function getInfoByCheckupId(checkupId) {
  return request({
    url: `/health/bs/info?checkupId=${checkupId}`,
    method: 'get'
  })
}

// 血脂异常列表
export function getBsAbnormal(checkupId) {
  return request({
    url: `/health/bs/abnormal/list`,
    method: 'get'
  })
}
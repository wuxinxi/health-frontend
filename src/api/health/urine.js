import request from '@/utils/request'

// 查询尿常规列表
export function listUrine(query) {
  return request({
    url: '/health/urine/list',
    method: 'get',
    params: query
  })
}

// 查询尿常规详细
export function getUrine(recordId) {
  return request({
    url: '/health/urine/' + recordId,
    method: 'get'
  })
}

// 新增尿常规
export function addUrine(data) {
  return request({
    url: '/health/urine',
    method: 'post',
    data: data
  })
}

// 修改尿常规
export function updateUrine(data) {
  return request({
    url: '/health/urine',
    method: 'put',
    data: data
  })
}

// 删除尿常规
export function delUrine(recordId) {
  return request({
    url: '/health/urine/' + recordId,
    method: 'delete'
  })
}


// 查询最近的 10次记录
export function getListByLatest(query) {
  return request({
    url: '/health/urine/latest/list',
    method: 'get',
    params: query
  })
}

// 查询详细
export function getInfoByCheckupId(checkupId) {
  return request({
    url: `/health/urine/info?checkupId=${checkupId}`,
    method: 'get'
  })
}
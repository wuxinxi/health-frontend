import request from '@/utils/request'

// 查询人体成分列表
export function listRtcf(query) {
  return request({
    url: '/health/rtcf/list',
    method: 'get',
    params: query
  })
}

// 查询人体成分详细
export function getRtcf(recordId) {
  return request({
    url: '/health/rtcf/' + recordId,
    method: 'get'
  })
}

// 新增人体成分
export function addRtcf(data) {
  return request({
    url: '/health/rtcf',
    method: 'post',
    data: data
  })
}

// 修改人体成分
export function updateRtcf(data) {
  return request({
    url: '/health/rtcf',
    method: 'put',
    data: data
  })
}

// 删除人体成分
export function delRtcf(recordId) {
  return request({
    url: '/health/rtcf/' + recordId,
    method: 'delete'
  })
}


// 查询最近的 10次记录
export function getListByLatest(query) {
  return request({
    url: '/health/rtcf/latest/list',
    method: 'get',
    params: query
  })
}

// 查询详细
export function getInfoByCheckupId(checkupId) {
  return request({
    url: `/health/rtcf/info?checkupId=${checkupId}`,
    method: 'get'
  })
}
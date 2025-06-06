import request from '@/utils/request'

export function getHistoryList(query) {
  return request({
    url: '/health/manager/history/list',
    method: 'get',
    params: query
  })
}

export function getHistoryInfo(query) {
  return request({
    url: '/health/manager/history/info',
    method: 'get',
    params: query
  })
}
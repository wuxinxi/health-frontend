import request from '@/utils/request'

export function getHistoryList(query) {
  return request({
    url: '/health/manager/history/list',
    method: 'get',
    params: query
  })
}
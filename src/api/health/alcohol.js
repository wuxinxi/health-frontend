import request from '@/utils/request'

export function getAlcoholByCheckupId(checkupId) {
  return request({ url: '/health/alcohol/info', method: 'get', params: { checkupId } })
}

export function getAlcoholRecentList(archiveId, limit = 10) {
  return request({ url: '/health/alcohol/latest/list', method: 'get', params: { archiveId, limit } })
}

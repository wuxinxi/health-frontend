import request from '@/utils/request'

export function getUserHealthsStatistics(query) {
  return request({
    url: '/health/manager/dashboard/getUserHealthStatistics',
    method: 'get',
    params: query
  })
}

export function getUserAgeStatistics(query) {
  return request({
    url: '/health/manager/dashboard/getAgeStatistics',
    method: 'get',
    params: query
  })
}

export function getUserGenderStatistics(query) {
  return request({
    url: '/health/manager/dashboard/getGenderStatistics',
    method: 'get',
    params: query
  })
}

export function getUserCheckupStatistics(range) {
  return request({
    url: '/health/manager/dashboard/getCheckupStatistics/' + range,
    method: 'get'
  })
}

export function getUserHighRiskStatistics(query) {
  return request({
    url: '/health/manager/dashboard/getHighRiskStatistics',
    method: 'get',
    params: query
  })
}
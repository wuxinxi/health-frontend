import request from '@/utils/request'

export function getUserHealthsStatistics(query) {
  return request({
    url: '/health/manager/index/dashboard/getUserStatistics',
    method: 'get',
    params: query
  })
}

export function getUserCheckupCountStatistics(query) {
  return request({
    url: '/health/manager/index/dashboard/getUserCheckupCountStatistics',
    method: 'get',
    params: query
  })
}

export function getUserAgeStatistics(query) {
  return request({
    url: '/health/manager/index/dashboard/getAgeStatistics',
    method: 'get',
    params: query
  })
}

export function getUserGenderStatistics(query) {
  return request({
    url: '/health/manager/index/dashboard/getGenderStatistics',
    method: 'get',
    params: query
  })
}

export function getUserCheckupStatistics(range) {
  return request({
    url: '/health/manager/index/dashboard/getCheckupStatistics/' + range,
    method: 'get'
  })
}

export function getUserHighRiskStatistics(query) {
  return request({
    url: '/health/manager/index/dashboard/getHighRiskStatistics',
    method: 'get',
    params: query
  })
}


export function getUserNewUserStatistics(data) {
  return request({
    url: '/health/manager/index/dashboard/getNewUserStatistics',
    method: 'post',
    data: data
  })
}

export function getUserExceptionCheckupStatistics(data) {
  return request({
    url: '/health/manager/index/dashboard/getExceptionCheckupStatistics',
    method: 'post',
    data: data
  })
}
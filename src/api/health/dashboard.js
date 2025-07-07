import request from '@/utils/request'

/**
 *
 * @param 
 * @returns 年度统计
 */
export function getUserAnnualStatistics() {
  return request({
    url: `/health/manager/dashboard/getUserAnnualStatistics`,
    method: 'get',
  })
}

/**
 * 
 * @param   
 * @returns 总体检数+今日体检数
 */
export function getUserCheckupCountStatistics(query) {
  return request({
    url: '/health/manager/dashboard/getUserCheckupCountStatistics',
    method: 'get',
    params: query
  })
}

/**
 * 
 * @returns 体检机构统计
 */
export function getUserAnnualStatisticsByDeptId() {
  return request({
    url: '/health/manager/dashboard/getUserAnnualStatisticsByDeptId',
    method: 'get'
  })
}

export function getUserMedicalCheckupsList(params) {
  return request({
    url: '/health/manager/dashboard/getUserMedicalCheckupsList',
    method: 'get',
    params: params
  })

}
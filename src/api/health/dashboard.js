import request from '@/utils/request'

/**
 *
 * @param deptId
 * @returns 年度统计
 */
export function getUserAnnualStatistics() {
  return request({
    url: `/health/manager/dashboard/getUserAnnualStatistics`,
    method: 'get',
  })
}

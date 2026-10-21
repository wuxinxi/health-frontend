import request from '@/utils/request'

/** 按主检测记录 ID 获取整轮岗检详情，不能将 recordId 或档案 ID 混用。 */
export function getPreShiftByCheckupId(checkupId) {
  return request({
    url: '/health/shift/info',
    method: 'get',
    params: {
      checkupId,
    },
  })
}

/** 获取同一档案最近的整轮岗检记录，排序在展示层统一处理。 */
export function getPreShiftRecentList(archiveId, limit = 10) {
  return request({
    url: '/health/shift/latest/list',
    method: 'get',
    params: {
      archiveId,
      limit,
    },
  })
}

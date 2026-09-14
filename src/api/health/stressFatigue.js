import request from '@/utils/request'

// 查询压力疲劳检测记录详细信息 (根据 checkupId 查询)
export function getStressFatigueRecord(checkupId) {
  return request({
    url: '/health/stress-fatigue/records/info',
    method: 'get',
    params: { checkupId: checkupId }
  })
}

// 管理端报告接口：数据结构与 App session result 对齐，但使用后台登录权限鉴权。
export function getStressFatigueReport(checkupId) {
  return request({
    url: '/health/stress-fatigue/records/report',
    method: 'get',
    params: { checkupId }
  })
}

// 可选：获取列表的接口
export function listStressFatigueRecord(query) {
  return request({
    url: '/health/stress-fatigue/records/list',
    method: 'get',
    params: query
  })
}

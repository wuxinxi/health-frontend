import request from '@/utils/request'

// 查询AI报告
export function getAiReport(archiveId) {
  return request({
    url: '/health/report/' + archiveId,
    method: 'get',
  })
}

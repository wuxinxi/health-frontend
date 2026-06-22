import request from '@/utils/request'

// 查询AI设备用量列表
export function listAiDeviceUsage(query) {
  return request({
    url: '/health/aiDeviceUsage/list',
    method: 'get',
    params: query
  })
}

// 查询AI设备用量详细
export function getAiDeviceUsage(id) {
  return request({
    url: '/health/aiDeviceUsage/' + id,
    method: 'get'
  })
}

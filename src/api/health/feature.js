import request from '@/utils/request'

// 查询人脸特征列表
export function listFeature(query) {
  return request({
    url: '/health/feature/list',
    method: 'get',
    params: query
  })
}

// 查询人脸特征详细
export function getFeature(id) {
  return request({
    url: '/health/feature/' + id,
    method: 'get'
  })
}

// 新增人脸特征
export function addFeature(data) {
  return request({
    url: '/health/feature',
    method: 'post',
    data: data
  })
}

// 修改人脸特征
export function updateFeature(data) {
  return request({
    url: '/health/feature',
    method: 'put',
    data: data
  })
}

// 删除人脸特征
export function delFeature(id) {
  return request({
    url: '/health/feature/' + id,
    method: 'delete'
  })
}

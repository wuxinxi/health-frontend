import request from '@/utils/request'

export function uploadNewVersion(file, params) {
  const formData = new FormData()
  formData.append('file', file)
  for (const [key, value] of Object.entries(params)) {
    if (Array.isArray(value)) {
      value.forEach(item => formData.append(key, item))
    } else {
      formData.append(key, value)
    }
  }
  return request({
    url: '/health/version/uploadNewVersion',
    method: 'post',
    timeout: 1200000, // 2分钟
    data: formData,
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}
export function getVersionUpdateDeptTree() {
  return request({
    url: '/health/version/updateDeptTree',
    method: 'get'
  })
}

// 查询版本管理列表
export function listVersion(query) {
  return request({
    url: '/health/version/list',
    method: 'get',
    params: query
  })
}

// 查询版本管理详细
export function getVersion(id) {
  return request({
    url: '/health/version/' + id,
    method: 'get'
  })
}

// 新增版本管理
export function addVersion(data) {
  return request({
    url: '/health/version',
    method: 'post',
    data: data
  })
}

// 修改版本管理
export function updateVersion(data) {
  return request({
    url: '/health/version',
    method: 'put',
    data: data
  })
}

// 删除版本管理
export function delVersion(id) {
  return request({
    url: '/health/version/' + id,
    method: 'delete'
  })
}
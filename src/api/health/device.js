import request from '@/utils/request'

// 查询设备管理列表
export function listDevice(query) {
  return request({
    url: '/health/device/list',
    method: 'get',
    params: query
  })
}

// 查询设备管理详细
export function getDevice(id) {
  return request({
    url: '/health/device/' + id,
    method: 'get'
  })
}

// 新增设备管理
export function addDevice(data, arcSoftLicenseId) {
  return request({
    url: '/health/device',
    method: 'post',
    params: arcSoftLicenseId == null ? undefined : { arcSoftLicenseId },
    data: data
  })
}

// 修改设备管理
export function updateDevice(data, arcSoftLicenseId) {
  return request({
    url: '/health/device',
    method: 'put',
    params: arcSoftLicenseId == null ? undefined : { arcSoftLicenseId },
    data: data
  })
}

// 生成或重置设备 AI 激活码
export function generateDeviceAiActivationCode(id) {
  return request({
    url: '/health/device/' + id + '/ai-activation-code',
    method: 'post'
  })
}

// 作废设备 AI 激活码，允许设备后续静默换发 AI 密钥
export function clearDeviceAiActivationCode(id) {
  return request({
    url: '/health/device/' + id + '/ai-activation-code',
    method: 'delete'
  })
}

// 删除设备管理
export function delDevice(id) {
  return request({
    url: '/health/device/' + id,
    method: 'delete'
  })
}

// 查询每种设备总数
export function selectDeviceCounts() {
  return request({
    url: '/health/device/selectDeviceStatistics',
    method: 'get',
  })
}

// 查询每种设备总数
export function selectDeviceCountsByProvince() {
  return request({
    url: '/health/device/selectDeviceCountsByProvince',
    method: 'get',
  })
}

export function listAppVersions() {
  return request({
    url: '/health/device/appVersions',
    method: 'get',
  })
}

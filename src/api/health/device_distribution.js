import request from '@/utils/request'

// 获取设备地理分布数据
export function getDeviceDistribution() {
  return request({
    url: '/health/device/distribution',
    method: 'get'
  })
}

// 获取指定省份的设备详细信息
export function getProvinceDeviceDetail(provinceName) {
  return request({
    url: '/health/device/province-detail',
    method: 'get',
    params: {
      province: provinceName
    }
  })
}
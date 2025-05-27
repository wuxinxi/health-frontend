import request from '@/utils/request'
import { getH5Token } from '@/utils/auth'

export function validateIdCardLastFour(data) {
  return request({
    url: '/h5/health/validate',
    method: 'post',
    data: data
  })
}

export function getInfo() {
  return request({
    url: '/h5/health/getInfo',
    method: 'get',
    headers: {
      'H5-Token': getH5Token()
    },
  })
}

export function getRecentCheckupList(archiveId) {
  return request({
    url: '/h5/health/recent',
    method: 'post',
    data: {
      archiveId: archiveId
    },
    headers: {
      'H5-Token': getH5Token()
    },
  })
}

export function getRecentCheckupListByCheckType(archiveId, checkType) {
  return request({
    url: `/h5/health/recent/${archiveId}/${checkType}`,
    method: 'get',
    headers: {
      'H5-Token': getH5Token()
    },
  })
}
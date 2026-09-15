import { getH5Token } from '@/utils/auth'
import request from '@/utils/request'

export function validateIdCardLastFour(data) {
  return request({
    url: '/h5/health/validate',
    method: 'post',
    data: data,
  })
}

export function getInfo() {
  return request({
    url: '/h5/health/getInfo',
    method: 'get',
    headers: {
      'H5-Token': getH5Token(),
    },
    skipH5AuthRecovery: true,
    silentError: true,
  })
}

export function createH5ShareLink() {
  return request({
    url: '/h5/health/share',
    method: 'post',
    headers: {
      'H5-Token': getH5Token(),
      repeatSubmit: false,
    },
  })
}

export function resolveH5ShareLink(shareToken) {
  return request({
    url: '/h5/health/share/resolve',
    method: 'post',
    data: { shareToken },
    headers: {
      repeatSubmit: false,
    },
    skipH5AuthRecovery: true,
    silentError: true,
  })
}

export function getRecentCheckupList() {
  return request({
    url: '/h5/health/recent',
    method: 'post',
    data: {},
    headers: {
      'H5-Token': getH5Token(),
    },
  })
}

export function getRecentCheckupListByCheckType(archiveId, checkType) {
  const resolvedCheckType = checkType || archiveId
  return request({
    url: `/h5/health/recent/${resolvedCheckType}`,
    method: 'get',
    headers: {
      'H5-Token': getH5Token(),
    },
  })
}

export function getAiReport() {
  return request({
    url: '/h5/health/report',
    method: 'get',
    headers: {
      'H5-Token': getH5Token(),
    },
  })
}

export function getStressFatigueRecentList(limit = 10) {
  return request({
    url: '/h5/health/stress-fatigue/recent',
    method: 'get',
    params: { limit },
    headers: {
      'H5-Token': getH5Token(),
    },
  })
}

export function getStressFatigueReport(checkupId) {
  return request({
    url: `/h5/health/stress-fatigue/report/${checkupId}`,
    method: 'get',
    headers: {
      'H5-Token': getH5Token(),
    },
  })
}

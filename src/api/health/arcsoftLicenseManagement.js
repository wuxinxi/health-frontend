import request from '@/utils/request'

export const arcSoftLicenseUrl = '/health/arcsoft-license'

export function listLicenses(params) {
  return request({ url: arcSoftLicenseUrl + '/list', method: 'get', params })
}

export function createLicense(data) {
  return request({
    url: arcSoftLicenseUrl,
    method: 'post',
    headers: { repeatSubmit: false },
    data
  })
}

export function updateLicense(id, activeKey) {
  return request({
    url: `${arcSoftLicenseUrl}/${id}`,
    method: 'put',
    headers: { repeatSubmit: false },
    data: { activeKey }
  })
}

export function deleteLicense(id) {
  return request({ url: `${arcSoftLicenseUrl}/${id}`, method: 'delete' })
}

export function importLicenses(file, applicationId) {
  const data = new FormData()
  data.append('file', file)
  data.append('applicationId', applicationId)
  return request({
    url: arcSoftLicenseUrl + '/importData',
    method: 'post',
    headers: { 'Content-Type': 'multipart/form-data', repeatSubmit: false },
    timeout: 120000,
    data
  })
}

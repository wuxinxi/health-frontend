import request from '@/utils/request'

export function checkJsonApi(targetUrl) {
  return request({
    url: '/proxy/check-json',
    method: 'get',
    params: {
      url: targetUrl
    }
  })
}

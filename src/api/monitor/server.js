import request from '@/utils/request'

// 获取服务信息
export function getServer() {
  return request({
    url: '/monitor/server',
    method: 'get'
  })
}

// Python rPPG 服务状态和进程指标
export function getRppgStatus() {
  return request({ url: '/monitor/rppg/status', method: 'get' })
}

export function getRppgMetrics() {
  return request({ url: '/monitor/rppg/metrics', method: 'get' })
}

// 获取SSL证书状态
export function checkSsl(domain) {
  return request({ 
    url: '/monitor/server/ssl',
    method: 'get',
    params: { domain }
  })
}

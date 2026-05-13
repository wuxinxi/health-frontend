import request from '@/utils/request'

// 搜索居民（根据当前登录用户权限过滤）
export function searchResident(keyword) {
  return request({
    url: '/health/resident/search',
    method: 'get',
    params: { keyword }
  })
}

// 获取居民 AI 上下文（档案 + 体检数据摘要）
export function getResidentContext(residentId, scope) {
  return request({
    url: '/health/resident/context',
    method: 'post',
    data: { residentId, scope }
  })
}

import request from '@/utils/request'

// 查询体检记录主表列表
export function listCheckups(query) {
  return request({
    url: '/health/checkups/list',
    method: 'get',
    params: query
  })
}

// 查询体检记录主表详细
export function getCheckups(checkupId) {
  return request({
    url: '/health/checkups/' + checkupId,
    method: 'get'
  })
}

// 新增体检记录主表
export function addCheckups(data) {
  return request({
    url: '/health/checkups',
    method: 'post',
    data: data
  })
}

// 修改体检记录主表
export function updateCheckups(data) {
  return request({
    url: '/health/checkups',
    method: 'put',
    data: data
  })
}

// 删除体检记录主表
export function delCheckups(checkupId) {
  return request({
    url: '/health/checkups/' + checkupId,
    method: 'delete'
  })
}

// 按天数统计检查次数
export function getUserCheckupCountsByDays(){
  return request({
    url: '/health/checkups/getCheckupCountsByDays',
    method: 'get'
  })
}

// 查询检查异常列表
export function getAbnormalList(query) {
  return request({
    url: '/health/checkups/getAbnormalList',
    method: 'get',
    params: query
  })
}

// 查询检查异常今日数量
export function getAbnormalTodayCount(){
  return request({
    url: '/health/checkups/getAbnormalTodayCount',
    method: 'get'
  })
}

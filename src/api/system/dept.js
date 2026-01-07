import request from '@/utils/request'

// 查询部门列表
export function listDept(query) {
  return request({
    url: '/system/dept/list',
    method: 'get',
    params: query
  })
}

// 查询部门列表（排除节点）
export function listDeptExcludeChild(deptId) {
  return request({
    url: '/system/dept/list/exclude/' + deptId,
    method: 'get'
  })
}

// 查询部门详细
export function getDept(deptId) {
  return request({
    url: '/system/dept/' + deptId,
    method: 'get'
  })
}

// 新增部门
export function addDept(data) {
  return request({
    url: '/system/dept',
    method: 'post',
    data: data
  })
}

// 修改部门
export function updateDept(data) {
  return request({
    url: '/system/dept',
    method: 'put',
    data: data
  })
}

// 删除部门
export function delDept(deptId) {
  return request({
    url: '/system/dept/' + deptId,
    method: 'delete'
  })
}

// 院长驾驶舱
export function getDeptListInfo() {
  return request({
    url: '/health/analysis/dept/list',
    method: 'get'
  })
}

/**
 * 查询部门筛查统计信息
 * @returns 
 */
export function getDeptListScreening() {
  return request({
    url: '/health/analysis/dept/screeningStats',
    method: 'get'
  })
}

/**
 * 查询最大orderNum
 * @returns 
 */
export function getMaxOrderNum(deptId) {
  return request({
    url: '/system/dept/maxOrderNum/' + deptId,
    method: 'get'
  })
}
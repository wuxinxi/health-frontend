import request from '@/utils/request'
const url = '/health/arcsoft-application'
export const listApplications = () => request({ url: url + '/list', method: 'get' })
export const saveApplication = (id, data) => request({
  url: id ? `${url}/${id}` : url, method: id ? 'put' : 'post',
  headers: { repeatSubmit: false }, data
})
export const deleteApplication = id => request({ url: `${url}/${id}`, method: 'delete' })

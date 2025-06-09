import request from '@/utils/request'
export function getArchiveBasicByArchiveId(archiveId) {
    return request({
        url: `/health/basic/${archiveId}`,
        method: 'get',
    })
}

export function saveOrUpdateArchiveBasic(data) {
    return request({
        url: '/health/basic/saveOrUpdate',
        method: 'post',
        data: data
    })
}

export function getArchiveBasicDetailByArchiveId(query) {
    return request({
        url: '/health/basic_detail',
        method: 'get',
        params: query
    })
}

export function saveOrUpdateArchiveBasicDetail(data) {
    return request({
        url: '/health/basic_detail/saveOrUpdate',
        method: 'post',
        data: data
    })
}

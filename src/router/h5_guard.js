import useH5Store from '@/store/modules/h5'
import { getH5Token, getCookie } from '@/utils/auth'
import NProgress from 'nprogress'

export default function h5Guard(to, from, next) {
    if (to.path.startsWith('/h5/auth')) {
        next()
        return
    }
    if (getH5Token()) {
        // 判断是否已经拉取用户信息
        if (useH5Store().userInfo === null) {
            useH5Store().getInfo()
                .then(() => {
                    next()
                })
                .catch(() => {
                    useH5Store().logout()
                    const id = getCookie('id')
                    next(`/h5/auth/${id}?redirect=${to.fullPath}`) // 否则全部重定向到登录页
                    NProgress.done()
                })
        } else {
            next()
        }
    } else {
        const id = getCookie('id')
        next(`/h5/auth/${id}?redirect=${to.fullPath}`) // 否则全部重定向到登录页
        NProgress.done()
    }
}
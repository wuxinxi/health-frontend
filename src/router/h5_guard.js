import useH5Store from '@/store/modules/h5'
import { createH5ShareLink, resolveH5ShareLink } from '@/api/health/h5'
import { createCookie, getH5Token, getCookie, setH5Token } from '@/utils/auth'
import NProgress from 'nprogress'

const SHARE_CONTEXT_KEY = 'h5-share-context'
const DEFAULT_SHARE_TTL_SECONDS = 24 * 60 * 60

function getShareContext() {
    try {
        const context = JSON.parse(sessionStorage.getItem(SHARE_CONTEXT_KEY))
        if (!context || !context.shareToken || context.expiresAt <= Date.now()) {
            sessionStorage.removeItem(SHARE_CONTEXT_KEY)
            return null
        }
        return context
    } catch (_) {
        return null
    }
}

function rememberShareContext(shareToken, archiveId, expiresIn = DEFAULT_SHARE_TTL_SECONDS) {
    try {
        sessionStorage.setItem(SHARE_CONTEXT_KEY, JSON.stringify({
            shareToken,
            archiveId: String(archiveId),
            expiresAt: Date.now() + Number(expiresIn || DEFAULT_SHARE_TTL_SECONDS) * 1000
        }))
    } catch (_) {
        // 禁用 sessionStorage 时仍可正常访问，只是不复用分享令牌。
    }
}

function sameArchive(context, archiveId) {
    return context && String(context.archiveId) === String(archiveId)
}

function normalizeArchiveId(value) {
    const id = String(value || '')
    return /^\d+$/.test(id) && id !== '0' ? id : null
}

function getArchiveIdFromShareToken(shareToken) {
    const match = String(shareToken || '').match(/^(\d+)\.[A-Za-z0-9]+$/)
    return normalizeArchiveId(match && match[1])
}

export default function h5Guard(to, from, next) {
    if (to.path.startsWith('/h5/auth')) {
        next()
        return
    }
    const shareToken = to.query && to.query.shareToken
    const routeArchiveId = normalizeArchiveId(to.query && to.query.id)
    const fallbackArchiveId = routeArchiveId
        || getArchiveIdFromShareToken(shareToken)
        || normalizeArchiveId(getCookie('id'))
    const continueWithArchiveId = (archiveId, token) => {
        const id = normalizeArchiveId(archiveId)
        const query = { ...to.query }
        let changed = false
        if (id && String(query.id || '') !== id) {
            query.id = id
            changed = true
        }
        if (token && query.shareToken !== token) {
            query.shareToken = token
            changed = true
        }
        if (changed) {
            next({ path: to.path, query, hash: to.hash, replace: true })
        } else {
            next()
        }
    }
    if (shareToken) {
        const h5Store = useH5Store()
        const resolveSharedSession = () => resolveH5ShareLink(shareToken)
            .then(response => {
                const info = response.data
                setH5Token(info.token)
                h5Store.token = info.token
                h5Store.archiveId = info.archiveId
                h5Store.userInfo = info
                createCookie('id', info.archiveId)
                rememberShareContext(shareToken, info.archiveId)
                continueWithArchiveId(info.archiveId, shareToken)
            })
            .catch(() => {
                next({
                    path: fallbackArchiveId ? `/h5/auth/${fallbackArchiveId}` : '/h5/auth',
                    query: { shareInvalid: '1' }
                })
                NProgress.done()
            })

        const context = getShareContext()
        if (getH5Token() && context?.shareToken === shareToken) {
            const ensureUser = h5Store.userInfo === null
                ? h5Store.getInfo()
                : Promise.resolve()
            ensureUser
                .then(() => sameArchive(context, h5Store.archiveId)
                    ? continueWithArchiveId(h5Store.archiveId, shareToken)
                    : resolveSharedSession())
                .catch(resolveSharedSession)
        } else {
            resolveSharedSession()
        }
        return
    }
    if (getH5Token()) {
        const h5Store = useH5Store()
        const continueWithShareableUrl = () => {
            const context = getShareContext()
            if (sameArchive(context, h5Store.archiveId)) {
                continueWithArchiveId(h5Store.archiveId, context.shareToken)
                return
            }
            createH5ShareLink()
                .then(response => {
                    const token = response.data && response.data.shareToken
                    if (!token) {
                        continueWithArchiveId(h5Store.archiveId)
                        return
                    }
                    rememberShareContext(token, h5Store.archiveId, response.data.expiresIn)
                    continueWithArchiveId(h5Store.archiveId, token)
                })
                .catch(() => continueWithArchiveId(h5Store.archiveId))
        }
        // 判断是否已经拉取用户信息
        if (h5Store.userInfo === null) {
            h5Store.getInfo()
                .then(() => {
                    continueWithShareableUrl()
                })
                .catch(() => {
                    h5Store.logout()
                    next(fallbackArchiveId
                        ? `/h5/auth/${fallbackArchiveId}?redirect=/h5/me`
                        : '/h5/auth')
                    NProgress.done()
                })
        } else {
            continueWithShareableUrl()
        }
    } else {
        next(fallbackArchiveId ? `/h5/auth/${fallbackArchiveId}` : '/h5/auth')
        NProgress.done()
    }
}

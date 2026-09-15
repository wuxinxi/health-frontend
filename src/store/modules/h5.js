import { getH5Token, setH5Token, removeH5Token, createCookie } from '@/utils/auth'
import { validateIdCardLastFour, getInfo } from '@/api/health/h5'

const useH5Store = defineStore(
  'h5',
  {
    state: () => ({
      token: getH5Token(),
      archiveId: '',
      userInfo: null,
    }),
    actions: {
      // 身份证后4 位验证
      validate( archiveId, lastFour) {
        return new Promise((resolve, reject) => {
          validateIdCardLastFour({ archiveId, lastFour }).then(response => {
            const token = response.data.token
            setH5Token(token)
            // Cookie 持久化后同步更新内存状态，避免首次登录进入 H5 时 token 仍为空。
            this.token = token
            this.archiveId = response.data.archiveId
            createCookie('id', this.archiveId)
            this.userInfo = response.data
            resolve(response)
          }).catch(error => {
            this.userInfo = null
            reject(error)
          })
        })
      },

      // 获取用户信息
      getInfo() {
        return new Promise((resolve, reject) => {
          getInfo().then(response => {
            this.token = getH5Token()
            this.userInfo = response.data
            this.archiveId = response.data.archiveId
            createCookie('id', this.archiveId)
            resolve(response)
          }).catch(error => {
            reject(error)
          })
        })
      },

      // token 过期
      logout() {
       return new Promise((resolve, _) => {
        removeH5Token()
        this.token = null
        this.userInfo = null
        resolve()
       })
      }
    }
  }
)

export default useH5Store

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
            setH5Token(response.data.token)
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
        this.userInfo = null
        resolve()
       })
      }
    }
  }
)

export default useH5Store
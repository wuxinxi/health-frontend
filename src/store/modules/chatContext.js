import { defineStore } from 'pinia'

const useChatContextStore = defineStore('chatContext', {
  state: () => ({
    // 当前活跃页面探测到的数据（仅用于提示，不再全局绑定）
    currentContext: null // { type, typeName, residentId, residentName, data, checkTime }
  }),
  actions: {
    setContext(context) {
      this.currentContext = context
    },
    clearContext() {
      this.currentContext = null
    }
  }
})

export default useChatContextStore

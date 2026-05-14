import useChatContextStore from '@/store/modules/chatContext'
import { onUnmounted, watch, onActivated, onDeactivated } from 'vue'

/**
 * 页面级健康数据上下文钩子
 * 仅负责告诉 Store "当前活跃页面有什么数据可导入"
 * @param {Function|Ref|ComputedRef} contextSource 返回当前上下文数据的源
 */
export function useHealthContext(contextSource) {
  const store = useChatContextStore()

  const getContextValue = () => {
    if (typeof contextSource === 'function') {
      return contextSource()
    }
    return contextSource?.value
  }

  const update = () => {
    const ctx = getContextValue()
    if (ctx) {
      store.setContext(ctx)
    }
  }

  // 监听数据变化并更新 store
  watch(contextSource, (newContext) => {
    if (newContext) {
      store.setContext(newContext)
    }
  }, { deep: true, immediate: true })

  // 处理 KeepAlive 场景：当页面切回活跃状态时，重新上报数据
  onActivated(() => {
    update()
  })

  // 当页面切走时，仅清除 currentContext（探测状态）
  onDeactivated(() => {
    const current = store.currentContext
    const mine = getContextValue()
    if (current && mine && 
        current.type === mine.type && 
        current.residentId === mine.residentId && 
        current.checkTime === mine.checkTime) {
      store.clearContext()
    }
  })

  onUnmounted(() => {
    store.clearContext()
  })
}

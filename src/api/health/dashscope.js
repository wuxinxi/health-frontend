import request, { isRelogin } from '@/utils/request'
import { getToken } from '@/utils/auth'
import { ElMessageBox } from 'element-plus'
import useUserStore from '@/store/modules/user'
import { getCurrentLang } from '@/language'

// 非流式调用 DashScope 应用代理接口。
// data 结构建议与 DashScope HTTP body 保持一致，便于前后端和官方文档一一对应。
export function dashScopeCompletion(data, options = {}) {
  return request({
    url: '/tool/ai/dashscope/completion',
    method: 'post',
    data,
    timeout: 120000,
    signal: options.signal,
    silentError: true
  })
}

// 上传本地文件并返回可直接传给 image_list / file_list 的 URL。
// 默认走 OSS，如需本地存储可传 { useOss: false }。
export function dashScopeUpload(files, options = {}) {
  const formData = new FormData()
  files.forEach(file => {
    formData.append('files', file)
  })
  if (options.useOss !== undefined) {
    formData.append('useOss', options.useOss)
  }
  if (options.expirationMs !== undefined) {
    formData.append('expirationMs', options.expirationMs)
  }
  return request({
    url: '/tool/ai/dashscope/upload',
    method: 'post',
    data: formData,
    signal: options.signal,
    silentError: true,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

// 查询当前账号 AI 权益能力。Web 走登录态；App 端同名后端接口走设备 AI 签名。
export function dashScopeCapabilities(options = {}) {
  return request({
    url: '/tool/ai/dashscope/capabilities',
    method: 'get',
    signal: options.signal,
    silentError: true
  })
}

// 流式调用 DashScope 应用代理接口。
// handlers.onMessage 用于消费普通 SSE 消息；
// handlers.onError 用于消费服务端主动发出的 error 事件；
// handlers.onDone 会在流正常结束或服务端 error 事件后触发，调用方可统一清理 loading/锁定状态。
// handlers.onAbort 会在用户主动停止生成时触发。
export async function dashScopeCompletionStream(data, handlers = {}) {
  const fetchOptions = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      LanguageCode: getCurrentLang(),
      Authorization: `Bearer ${getToken()}`
    },
    body: JSON.stringify(data)
  }
  if (handlers.signal) fetchOptions.signal = handlers.signal

  const response = await fetch(`${import.meta.env.VITE_APP_BASE_API}/tool/ai/dashscope/completion/stream`, fetchOptions)

  if (response.status === 401) {
    if (!isRelogin.show) {
      isRelogin.show = true
      ElMessageBox.confirm('登录状态已过期，您可以继续留在该页面，或者重新登录', '系统提示', {
        confirmButtonText: '重新登录',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        isRelogin.show = false
        useUserStore().logOut().then(() => { location.href = '/index' })
      }).catch(() => { isRelogin.show = false })
    }
    throw new Error('无效的会话，或者会话已过期，请重新登录。')
  }

  if (!response.ok || !response.body) {
    const errorText = await response.text()
    throw new Error(errorText || '流式请求失败')
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder('utf-8')
  let buffer = ''
  let lastYield = Date.now()

  try {
    while (true) {
      const { value, done } = await reader.read()
      if (done) {
        handlers.onDone && handlers.onDone()
        break
      }

      buffer += decoder.decode(value, { stream: true })
      const parsed = splitSseEvents(buffer)
      const chunks = parsed.chunks
      buffer = parsed.buffer

      let terminalEvent = false
      for (const chunk of chunks) {
        const lines = chunk.split(/\r?\n/)
        let eventName = 'message'
        const dataLines = []

        lines.forEach(line => {
          if (line.startsWith('event:')) {
            eventName = line.slice(6).trim()
          } else if (line.startsWith('data:')) {
            dataLines.push(line.slice(5).trim())
          }
        })

        const payloadText = dataLines.join('\n')
        if (!payloadText) {
          continue
        }

        let payload = payloadText
        try {
          payload = JSON.parse(payloadText)
        } catch (e) {
        }

        if (eventName === 'error') {
          handlers.onError && handlers.onError(payload)
          handlers.onDone && handlers.onDone(payload)
          terminalEvent = true
          break
        } else {
          handlers.onMessage && handlers.onMessage(payload, eventName)
          if (payloadText === '[DONE]') {
            handlers.onDone && handlers.onDone()
            terminalEvent = true
            break
          }
        }
      }

      if (terminalEvent) {
        await reader.cancel().catch(() => {})
        return
      }

      // 每 50ms 让出一次执行权给浏览器渲染，避免 Vue DOM 更新被连续微任务阻塞。
      const now = Date.now()
      if (now - lastYield >= 50) {
        await new Promise(resolve => requestAnimationFrame(resolve))
        lastYield = Date.now()
      }
    }
  } catch (e) {
    if (e.name === 'AbortError') {
      handlers.onAbort && handlers.onAbort()
    } else {
      throw e
    }
  }
}

function splitSseEvents(rawBuffer) {
  const chunks = []
  let buffer = rawBuffer

  while (true) {
    const lfIndex = buffer.indexOf('\n\n')
    const crlfIndex = buffer.indexOf('\r\n\r\n')
    if (lfIndex === -1 && crlfIndex === -1) {
      return { chunks, buffer }
    }

    let index = lfIndex
    let separatorLength = 2
    if (crlfIndex !== -1 && (lfIndex === -1 || crlfIndex < lfIndex)) {
      index = crlfIndex
      separatorLength = 4
    }

    chunks.push(buffer.slice(0, index))
    buffer = buffer.slice(index + separatorLength)
  }
}

import request from '@/utils/request'

// 查询平台级语音播报配置
export function getTtsConfig() {
  return request({
    url: '/health/tts/config',
    method: 'get'
  })
}

// 查询当前模型可用的音色目录
export function listTtsVoices(modelId) {
  return request({
    url: '/health/tts/voices',
    method: 'get',
    params: { modelId }
  })
}

// 保存平台级语音播报配置
export function saveTtsConfig(data) {
  return request({
    url: '/health/tts/config',
    method: 'put',
    data
  })
}

// 试听当前表单中的草稿配置
export function previewTts(data) {
  return request({
    url: '/health/tts/preview',
    method: 'post',
    data,
    responseType: 'blob',
    // 试听成功凭证通过响应头返回，保存时用于后端校验当前模型和音色。
    returnFullResponse: true
  })
}

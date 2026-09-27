import test from 'node:test'
import assert from 'node:assert/strict'
import { createSSRApp, h } from 'vue'
import { renderToString } from '@vue/server-renderer'
import { createServer } from 'vite'

test('history detail hides the AI suggestion section when no suggestion is available', async () => {
  globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} }
  const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' })
  try {
    const { default: HistoryDetailViewer } = await vite.ssrLoadModule('/src/components/HealthDetail/HistoryDetailViewer.vue')
    const emptyApp = createSSRApp({
      render: () => h(HistoryDetailViewer, { aiSuggestion: '', showChart: false })
    })
    emptyApp.config.globalProperties.$t = key => key
    const emptyHtml = await renderToString(emptyApp)
    assert.doesNotMatch(emptyHtml, /ai-suggestion-block/)

    const suggestionApp = createSSRApp({
      render: () => h(HistoryDetailViewer, { aiSuggestion: '保持规律作息。', showChart: false })
    })
    suggestionApp.config.globalProperties.$t = key => key
    const suggestionHtml = await renderToString(suggestionApp)
    assert.match(suggestionHtml, /ai-suggestion-block/)
  } finally {
    await vite.close()
  }
})

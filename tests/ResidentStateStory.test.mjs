import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { createSSRApp } from 'vue'
import { renderToString } from '@vue/server-renderer'

const titleCounts = { 一: 1, 二: 2, 三: 3 }

async function renderStory(report) {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
  try {
    const { default: Component } = await server.ssrLoadModule(
      '/src/views/health/details/stressFatigue/components/ResidentStateStory.vue'
    )
    return await renderToString(createSSRApp(Component, { report }))
  } finally {
    await server.close()
  }
}

function assertActionCount(html, expected) {
  const heading = html.match(/接下来，优先做好这([一二三])件事/)
  assert.ok(heading, '行动计划标题应说明实际条数')
  assert.equal(titleCounts[heading[1]], expected)
  assert.equal((html.match(/class="[^"]*\baction-item\b/g) || []).length, expected)
}

test('one guidance item uses existing lifestyle advice to show three real actions', async () => {
  const html = await renderStory({
    appReport: { guidance: { actions: [{ label: '结合主观困倦感判断', value: '结合昨夜睡眠判断。' }] } },
    assessment: { lifestyleAdvice: ['今晚尽量按时休息。', '白天安排短暂活动。'] }
  })
  assertActionCount(html, 3)
  assert.match(html, /今晚尽量按时休息/)
  assert.match(html, /白天安排短暂活动/)
})

test('one available action gets a one-item heading without invented advice', async () => {
  const html = await renderStory({
    appReport: { guidance: { actions: [{ label: '结合主观困倦感判断', value: '结合昨夜睡眠判断。' }] } }
  })
  assertActionCount(html, 1)
  assert.match(html, /action-grid--1/)
})

test('two available actions get a two-item heading', async () => {
  const html = await renderStory({
    assessment: { lifestyleAdvice: ['今晚尽量按时休息。', '白天安排短暂活动。'] }
  })
  assertActionCount(html, 2)
})

import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { compileScript, parse } from '@vue/compiler-sfc'
import * as vue from 'vue'
import { sortPreShiftRecords } from '../src/utils/preShift.js'

// 执行真实 H5 页面的 setup，仅替换网络与组件边界，防止回归到管理端查询接口。
function mountH5(fetchRecords) {
  const source = readFileSync(
    new URL(
      '../src/views/health/h5/detail/pre_shift_detail.vue',
      import.meta.url,
    ),
    'utf8',
  )
  const script = compileScript(parse(source).descriptor, {
    id: 'pre-shift-h5',
  }).content
  const mounted = []
  const unmounted = []
  const calls = []
  const route = { query: { from: 'share', ARCHIVE: 'untrusted-archive' } }
  const dependencies = {
    computed: vue.computed,
    ref: vue.ref,
    onMounted: (callback) => mounted.push(callback),
    onBeforeUnmount: (callback) => unmounted.push(callback),
    useRoute: () => route,
    useRouter: () => ({ push: (target) => calls.push(['push', target]) }),
    getRecentCheckupListByCheckType: (...args) => {
      calls.push(['fetch', ...args])
      return fetchRecords()
    },
    sortPreShiftRecords,
    CHECK_TYPE: { PRE_SHIFT: 'PRE_SHIFT' },
    ArrowLeft: {},
    PreShiftResultCard: {},
    PreShiftTrend: {},
    AiSuggestionCard: {},
  }
  const component = new Function(
    ...Object.keys(dependencies),
    script
      .replace(/^import[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '')
      .replace('export default', 'return'),
  )(...Object.values(dependencies))
  const scope = vue.effectScope()
  const state = scope.run(() => component.setup({}, { expose: () => {} }))
  const ready = Promise.all(mounted.map((callback) => callback()))
  return {
    state,
    calls,
    ready,
    stop: () => {
      unmounted.forEach((callback) => callback())
      scope.stop()
    },
  }
}

test('H5 仅按当前已验证身份查询岗检，并默认展示最新一轮', async () => {
  const page = mountH5(async () => ({
    data: [
      {
        recordId: 1,
        measuredAt: '2026-10-20 08:00:00',
        temperature: 35.2,
        alcohol: '20',
        aiSuggestion: '上次建议',
      },
      {
        recordId: 2,
        measuredAt: '2026-10-21 08:00:00',
        temperature: 36.6,
        alcohol: '0',
        aiSuggestion: '本次建议',
      },
    ],
  }))
  try {
    await page.ready
    assert.deepEqual(page.calls, [['fetch', 'PRE_SHIFT']])
    assert.equal(page.state.selectedRecord.value.recordId, 2)
    assert.equal(page.state.isLatest.value, true)
    page.state.selectedKey.value = '1'
    assert.equal(page.state.selectedRecord.value.temperature, 35.2)
    assert.equal(page.state.selectedRecord.value.alcohol, '20')
    assert.equal(page.state.selectedRecord.value.aiSuggestion, '上次建议')
    assert.equal(page.state.isLatest.value, false)
    assert.equal(page.calls.length, 1, '切换整轮记录无需重复请求或重新调用 AI')
    page.state.goBack()
    assert.deepEqual(page.calls[1], [
      'push',
      {
        path: '/h5/me',
        query: { from: 'share', ARCHIVE: 'untrusted-archive' },
      },
    ])
  } finally {
    page.stop()
  }
})

test('H5 查询失败可重试，空记录不生成虚假的正常报告', async () => {
  let fail = true
  const page = mountH5(async () => {
    if (fail) throw new Error('offline')
    return { data: [] }
  })
  try {
    await page.ready
    assert.equal(page.state.loadError.value, true)
    assert.equal(page.state.loading.value, false)
    fail = false
    await page.state.loadRecords()
    assert.equal(page.state.loadError.value, false)
    assert.equal(page.state.selectedRecord.value, null)
    assert.equal(page.state.recordOptions.value.length, 0)
  } finally {
    page.stop()
  }
})

test('卸载或重复加载后，过期的 H5 响应不能覆盖当前记录', async () => {
  for (const unmount of [false, true]) {
    const resolvers = []
    const page = mountH5(
      () => new Promise((resolve) => resolvers.push(resolve)),
    )
    if (unmount) page.stop()
    else {
      const latest = page.state.loadRecords()
      resolvers[1]({
        data: [{ recordId: 2, measuredAt: '2026-10-21', alcohol: '0' }],
      })
      await latest
    }
    resolvers[0]({
      data: [{ recordId: 1, measuredAt: '2026-10-20', alcohol: '80' }],
    })
    await page.ready
    assert.equal(
      page.state.selectedRecord.value?.recordId ?? null,
      unmount ? null : 2,
    )
    if (!unmount) page.stop()
  }
})

test('H5 路由和首页入口完整，详情不调用管理端接口', () => {
  const read = (file) =>
    readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')
  assert.match(
    read('src/router/index.js'),
    /path: 'me\/preShift'[\s\S]*?h5\/detail\/pre_shift_detail\.vue/,
  )
  assert.match(
    read('src/views/health/h5/index.vue'),
    /route\.preShift.*?\/h5\/me\/preShift/,
  )
  const page = read('src/views/health/h5/detail/pre_shift_detail.vue')
  assert.doesNotMatch(
    page,
    /getPreShiftByCheckupId|getPreShiftRecentList|getArchiveById/,
  )
  assert.match(page, /PreShiftResultCard :record="selectedRecord"/)
  assert.match(page, /:evaluation="selectedRecord\.aiSuggestion"/)
})

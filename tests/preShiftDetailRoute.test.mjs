import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { compileScript, parse } from '@vue/compiler-sfc'
import * as vue from 'vue'
import * as preShift from '../src/utils/preShift.js'

// 使用真实页面 setup，仅替换请求与界面组件，覆盖缓存路由和异步切换的调用链。
function mountDetail(route, overrides = {}) {
  const source = readFileSync(
    new URL('../src/views/health/details/preShift/index.vue', import.meta.url),
    'utf8',
  )
  const script = compileScript(parse(source).descriptor, {
    id: 'pre-shift-route-regression',
  }).content
  const calls = []
  const unmountCallbacks = []
  const dependencies = {
    computed: vue.computed,
    ref: vue.ref,
    watch: vue.watch,
    ...preShift,
    useRoute: () => route,
    getArchiveById: async (id) => {
      calls.push(['archive', id])
      return { data: { id, name: '演示用户' } }
    },
    getPreShiftByCheckupId: async (id) => {
      calls.push(['detail', id])
      return { data: { checkupId: id, archiveId: 7, alcohol: '0' } }
    },
    getPreShiftRecentList: async (id) => {
      calls.push(['history', id])
      return { rows: [] }
    },
    BaseLayout: {},
    PreShiftResultCard: {},
    PreShiftTrend: {},
    AiSuggestionCard: {},
    useHealthContext: () => {},
    CHECK_TYPE: { PRE_SHIFT: 'PRE_SHIFT' },
    i18n: { global: { t: (key) => key } },
    onBeforeUnmount: (callback) => unmountCallbacks.push(callback),
    ...overrides,
  }
  const component = new Function(
    ...Object.keys(dependencies),
    script
      .replace(/^import[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '')
      .replace('export default', 'return'),
  )(...Object.values(dependencies))
  const scope = vue.effectScope()
  const state = scope.run(() => component.setup({}, { expose: () => {} }))
  return {
    calls,
    state,
    stop: () => {
      unmountCallbacks.forEach((callback) => callback())
      scope.stop()
    },
  }
}
const makeRoute = () =>
  vue.reactive({
    path: '/medical/preShift/3317',
    params: { id: '3317' },
    query: { ARCHIVE: btoa('999') },
  })
async function flush() {
  for (let i = 0; i < 8; i++) {
    await Promise.resolve()
    await vue.nextTick()
  }
}

test('档案及历史始终使用详情中的 archiveId，不信任地址栏参数', async () => {
  const detail = mountDetail(makeRoute())
  try {
    await flush()
    assert.deepEqual(detail.calls, [
      ['detail', '3317'],
      ['archive', 7],
      ['history', 7],
    ])
    assert.equal(detail.state.record.value.alcohol, '0')
  } finally {
    detail.stop()
  }
})

test('离开缓存页面或卸载时，晚到的详情响应不会更新数据', async () => {
  for (const unmount of [false, true]) {
    const route = makeRoute()
    let resolve
    const detail = mountDetail(route, {
      getPreShiftByCheckupId: () =>
        new Promise((done) => {
          resolve = done
        }),
    })
    if (unmount) detail.stop()
    else {
      route.path = '/archive/info/99'
      route.params = { id: '99' }
      await flush()
    }
    resolve({ data: { archiveId: 7, alcohol: '80' } })
    await flush()
    assert.equal(detail.state.record.value, null)
    assert.equal(detail.calls.length, 0)
    if (!unmount) detail.stop()
  }
})

test('辅助接口失败不覆盖已经取得的本轮结果', async () => {
  const detail = mountDetail(makeRoute(), {
    getArchiveById: async () => {
      throw new Error('profile')
    },
    getPreShiftRecentList: async () => {
      throw new Error('history')
    },
  })
  try {
    await flush()
    assert.equal(detail.state.record.value.alcohol, '0')
    assert.equal(detail.state.profileError.value, true)
    assert.equal(detail.state.historyError.value, true)
    assert.equal(detail.state.loadError.value, false)
    assert.equal(detail.state.loading.value, false)
  } finally {
    detail.stop()
  }
})

test('未找到记录时不调用档案和历史接口', async () => {
  const detail = mountDetail(makeRoute(), {
    getPreShiftByCheckupId: async () => ({ data: null }),
  })
  try {
    await flush()
    assert.equal(detail.state.record.value, null)
    assert.deepEqual(detail.calls, [])
  } finally {
    detail.stop()
  }
})

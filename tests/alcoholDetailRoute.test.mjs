import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { compileScript, parse } from '@vue/compiler-sfc'
import * as vue from 'vue'
import * as alcohol from '../src/utils/alcohol.js'

// 执行实际 SFC 的 setup 和监听器，只替换界面组件与网络边界。
function mountDetail(route, getInfo = async () => ({ data: { archiveId: 7, value: '0' } })) {
  const source = readFileSync(new URL('../src/views/health/details/alcohol/index.vue', import.meta.url), 'utf8')
  const script = compileScript(parse(source).descriptor, { id: 'alcohol-route-regression' }).content
  const calls = []
  const unmountCallbacks = []
  const dependencies = {
    computed: vue.computed, ref: vue.ref, watch: vue.watch,
    ...alcohol,
    useRoute: () => route,
    getArchiveById: async () => ({ data: { id: 7 } }),
    getAlcoholByCheckupId: id => { calls.push(id); return getInfo(id) },
    getAlcoholRecentList: async () => ({ rows: [] }),
    BaseLayout: {}, AlcoholResultCard: {}, AlcoholReference: {}, AiSuggestionCard: {}, TrendCard: {},
    useHealthContext: () => {},
    CHECK_TYPE: { ALCOHOL: 'ALCOHOL' },
    i18n: { global: { t: key => key } },
    onBeforeUnmount: callback => unmountCallbacks.push(callback),
  }
  const component = new Function(...Object.keys(dependencies), script.replace(/^import .*$/gm, '').replace('export default', 'return'))(...Object.values(dependencies))
  const scope = vue.effectScope()
  const state = scope.run(() => component.setup({}, { expose: () => {} }))
  return { calls, state, stop: () => { unmountCallbacks.forEach(callback => callback()); scope.stop() } }
}

async function flush() {
  for (let i = 0; i < 5; i++) { await Promise.resolve(); await vue.nextTick() }
}

test('cached alcohol detail does not request missing IDs or load an unrelated route ID', async () => {
  const route = vue.reactive({ name: 'MedicalAlcoholDetail', path: '/medical/alcohol/3317', params: { id: '3317' } })
  const detail = mountDetail(route)
  try {
    await flush()
    assert.deepEqual(detail.calls, ['3317'])
    Object.assign(route, { name: 'Checkups', path: '/health/checkups', params: {} })
    await flush()
    assert.deepEqual(detail.calls, ['3317'], 'leaving a cached page must not send checkupId=undefined')
    await detail.state.loadData()
    assert.deepEqual(detail.calls, ['3317'], 'retry cannot request an ID from another page')
    Object.assign(route, { name: 'Info', path: '/archive/info/99', params: { id: '99' } })
    await flush()
    assert.deepEqual(detail.calls, ['3317'], 'an archive ID must not be treated as a checkup ID')
    Object.assign(route, { name: 'MedicalAlcoholDetail', path: '/medical/alcohol/3318', params: { id: '3318' } })
    await flush()
    assert.deepEqual(detail.calls, ['3317'], 'each cached detail instance only loads its own route')
    Object.assign(route, { name: 'MedicalAlcoholDetail', path: '/medical/alcohol/3317', params: { id: '3317' } })
    await flush()
    assert.deepEqual(detail.calls, ['3317', '3317'])
  } finally { detail.stop() }
})

test('unmount invalidates an in-flight alcohol request', async () => {
  const route = vue.reactive({ name: 'MedicalAlcoholDetail', path: '/medical/alcohol/3317', params: { id: '3317' } })
  let resolveInfo
  const detail = mountDetail(route, () => new Promise(resolve => { resolveInfo = resolve }))
  detail.stop()
  resolveInfo({ data: { archiveId: 7, value: '80' } })
  await flush()
  assert.equal(detail.state.record.value, null)
})

test('leaving the alcohol page invalidates a pending detail response', async () => {
  const route = vue.reactive({ name: 'MedicalAlcoholDetail', path: '/medical/alcohol/3317', params: { id: '3317' } })
  let resolveInfo
  const detail = mountDetail(route, () => new Promise(resolve => { resolveInfo = resolve }))
  try {
    Object.assign(route, { name: 'Checkups', path: '/health/checkups', params: {} })
    await flush()
    resolveInfo({ data: { archiveId: 7, value: '80' } })
    await flush()
    assert.equal(detail.state.record.value, null)
    assert.deepEqual(detail.calls, ['3317'])
  } finally { detail.stop() }
})

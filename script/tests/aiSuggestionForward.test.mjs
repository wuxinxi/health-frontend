import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as Vue from 'vue'
import { compile } from '@vue/compiler-dom'
import { renderToString } from '@vue/server-renderer'
import { switchForwardPlatform } from '../../src/utils/forwardPlatform.js'

const source = readFileSync(new URL('../../src/views/health/device/index.vue', import.meta.url), 'utf8')
const at = source.indexOf('prop="forwardAiFlag"')
const start = source.lastIndexOf('<el-row', at)
const end = source.indexOf('</el-row>', at) + '</el-row>'.length
const { code } = compile(source.slice(start, end), { mode: 'function' })
const render = new Function('Vue', code)(Vue)
render._rc = true
async function field(form, options = []) {
  const app = Vue.createSSRApp({ render, setup: () => ({ form, forwardPlatformOptions: options }) })
  app.config.globalProperties.$t = key => key
  for (const name of ['ElRow', 'ElCol', 'ElFormItem']) {
    app.component(name, { setup: (_, ctx) => () => Vue.h('div', ctx.slots.default?.()) })
  }
  app.component('ElSwitch', {
    props: ['modelValue', 'activeValue', 'inactiveValue', 'disabled'],
    setup: props => () => Vue.h('input', { type: 'checkbox', checked: props.modelValue === props.activeValue, disabled: props.disabled })
  })
  return renderToString(app)
}
assert.doesNotMatch(await field({ forwardFlag: 0, forwardAiFlag: 0 }), /checkbox/)
const legacy = await field({ forwardFlag: 1, forwardAiFlag: 0 })
assert.match(legacy, /checkbox/)
assert.doesNotMatch(legacy, /checked|disabled/)
assert.match(await field({ forwardFlag: 1, forwardAiFlag: 1 }), /checked/)
assert.match(await field({ forwardFlag: 1, forwardPlatformId: 9 }, [{ id: 9, payloadAdapter: 'LVCHENG_SOILT' }]), /disabled/)
assert.doesNotMatch(await field({ forwardFlag: 1, forwardPlatformId: 9 }, [{ id: 9, payloadAdapter: 'DEFAULT' }]), /disabled/)
assert.match(await field({ forwardFlag: 1, forwardPlatformId: 9 }), /disabled/)
assert.equal(switchForwardPlatform({ forwardAiFlag: 1 }, 9).forwardAiFlag, 0)
console.log('AI forwarding form: opt-in, disabled forwarding, protocol support and route switch passed')

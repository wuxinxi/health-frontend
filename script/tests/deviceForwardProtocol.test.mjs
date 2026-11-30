import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as Vue from 'vue'
import { compile } from '@vue/compiler-dom'
import { renderToString } from '@vue/server-renderer'

const source = readFileSync(new URL('../../src/views/health/device/index.vue', import.meta.url), 'utf8')
const field = source.indexOf('prop="forwardPlatformId"')
assert.ok(field >= 0, 'Device form must contain a forwarding protocol field')
const start = source.lastIndexOf('<el-col', field)
const end = source.indexOf('</el-col>', field) + '</el-col>'.length
const { code } = compile(source.slice(start, end), { mode: 'function' })
const render = new Function('Vue', code)(Vue)
render._rc = true

const container = (props, context) => () => Vue.h('section', context.slots.default?.())
async function renderProtocol(form, options = [], state = {}) {
  const app = Vue.createSSRApp({
    render,
    setup: () => ({
      form,
      forwardPlatformOptions: options,
      forwardPlatformLoading: false,
      forwardPlatformLoadFailed: false,
      handleForwardPlatformChange: () => {},
      ...state
    })
  })
  app.config.globalProperties.$t = (key, params) => params?.id ? `${key}:${params.id}` : key
  app.component('ElCol', { setup: container })
  app.component('ElFormItem', {
    props: ['label', 'prop'],
    setup: (props, context) => () => Vue.h('fieldset', { 'data-field': props.prop }, [props.label, context.slots.default?.()])
  })
  app.component('ElSelect', {
    props: ['modelValue', 'placeholder', 'loading'],
    setup: (props, context) => () => Vue.h('select', { 'data-model-value': props.modelValue }, context.slots.default?.())
  })
  app.component('ElOption', {
    props: ['label', 'value', 'disabled'],
    setup: props => () => Vue.h('option', { value: props.value, disabled: props.disabled }, props.label)
  })
  return renderToString(app)
}

const empty = await renderProtocol({ forwardFlag: 1, forwardPlatformId: null })
assert.match(empty, /data-field="forwardPlatformId"/, 'Enabled forwarding must show protocol UI even when no platform is configured')
assert.match(empty, /value="0"/, 'Default RSA must be an explicit selectable option')
assert.match(empty, /forwardPlatform.defaultSignProtocol/)
assert.doesNotMatch(await renderProtocol({ forwardFlag: 0, forwardPlatformId: null }), /data-field=/)

const configured = await renderProtocol({ forwardFlag: 1, forwardPlatformId: 9 }, [{ id: 9, platformName: 'Example', authType: 'OAUTH2_CLIENT_CREDENTIALS' }])
assert.match(configured, /data-model-value="9"/)
assert.match(configured, /Example/)

const bound = { forwardFlag: 1, forwardPlatformId: 9 }
const unavailable = await renderProtocol(bound)
assert.match(unavailable, /data-model-value="9"/, 'Unavailable bindings must not silently select RSA')
assert.match(unavailable, /value="9" disabled/)
assert.equal(bound.forwardPlatformId, 9)

const failed = await renderProtocol({ forwardFlag: 1, forwardPlatformId: null }, [], { forwardPlatformLoadFailed: true })
assert.match(failed, /forwardPlatform.optionsLoadFailed/)
console.log('Device forwarding protocol UI: default, disabled, configured, unavailable binding and fetch failure passed')

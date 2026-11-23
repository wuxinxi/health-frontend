import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const root = fileURLToPath(new URL('../', import.meta.url));
const require = createRequire(import.meta.url);
const { parse, compileScript, compileTemplate, compileStyle } = require('@vue/compiler-sfc');
const Vue = require('vue');
const { createI18n } = require('vue-i18n');
const messages = JSON.parse(fs.readFileSync(path.join(root, 'src/language/zh_CN.json'), 'utf8'));
const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'arcsoft-unbind-test-'));
const vueUrl = pathToFileURL(path.join(path.dirname(require.resolve('vue/package.json')), 'dist/vue.runtime.esm-bundler.js')).href;
const i18nUrl = pathToFileURL(path.join(path.dirname(require.resolve('vue-i18n/package.json')), 'dist/vue-i18n.mjs')).href;
const apiUrl = pathToFileURL(path.join(scratch, 'api.mjs')).href;
let apiSource = fs.readFileSync(path.join(root, 'src/api/health/arcsoftLicense.js'), 'utf8');
apiSource = apiSource.replace("import request from '@/utils/request';", 'const request = options => globalThis.__arcsoftUnbindTest.request(options);');
fs.writeFileSync(path.join(scratch, 'api.mjs'), apiSource);
const api = await import(apiUrl);
const file = path.join(root, 'src/views/health/device/DeviceArcSoftLicenseField.vue');
const { descriptor, errors } = parse(fs.readFileSync(file, 'utf8'));
assert.deepEqual(errors, []);
const script = compileScript(descriptor, { id: 'arcsoft-unbind-test', genDefaultAs: '__field' });
assert.deepEqual(compileTemplate({ source: descriptor.template.content, filename: file, id: 'arcsoft-unbind-test', compilerOptions: { bindingMetadata: script.bindings } }).errors, []);
for (const style of descriptor.styles) assert.deepEqual(compileStyle({ source: style.content, filename: file, id: 'arcsoft-unbind-test', scoped: style.scoped }).errors, []);
let compiled = script.content
  .replace(/from 'vue'/g, `from '${vueUrl}'`)
  .replace(/from 'vue-i18n'/g, `from '${i18nUrl}'`)
  .replace(/import \{ ElMessage \} from 'element-plus';/, 'const ElMessage = { error: text => globalThis.__arcsoftUnbindTest.notices.push(["error", text]), warning: text => globalThis.__arcsoftUnbindTest.notices.push(["warning", text]), success: text => globalThis.__arcsoftUnbindTest.notices.push(["success", text]) };')
  .replace(/import \{ Key, CircleCheckFilled, Unlock \} from '@element-plus\/icons-vue';/, 'const Key = {}, CircleCheckFilled = {}, Unlock = {};')
  .replace(/import ArcSoftConfirmationDialog from '\.\/ArcSoftConfirmationDialog.vue';/, 'const ArcSoftConfirmationDialog = {};')
  .replace(/from '@\/api\/health\/arcsoftLicense'/g, `from '${apiUrl}'`);
fs.writeFileSync(path.join(scratch, 'field.mjs'), compiled + '\n__field.render=()=>null; export default __field;');
const { default: Field } = await import(pathToFileURL(path.join(scratch, 'field.mjs')).href);
const renderer = Vue.createRenderer({ createElement: () => ({}), createText: () => ({}), createComment: () => ({}), insert: () => {}, remove: () => {}, setText: () => {}, setElementText: () => {}, parentNode: () => null, nextSibling: () => null, patchProp: () => {} });
const oldBinding = { id: 71, applicationName: 'Test application', sdkVersion: 5, maskedKey: '****1234' };
const flush = async () => { await new Promise(resolve => setImmediate(resolve)); await Vue.nextTick(); };

async function mount({ readback = { code: 200 }, deletion = { code: 200 }, readError, deleteError } = {}) {
  const context = { calls: [], notices: [], emitted: [] };
  let gets = 0;
  context.request = async options => {
    context.calls.push(options);
    if (options.method === 'delete') {
      if (deleteError) throw deleteError;
      return deletion;
    }
    if (++gets === 1) return { code: 200, data: { ...oldBinding } };
    if (readError) throw readError;
    return typeof readback === 'function' ? readback() : readback;
  };
  globalThis.__arcsoftUnbindTest = context;
  const app = renderer.createApp(Field, { devicePk: 42, deviceId: 'TEST-DEVICE', modelValue: null, 'onUpdate:modelValue': value => context.emitted.push(value) });
  app.use(createI18n({ legacy: false, locale: 'zh', messages: { zh: messages } }));
  const vm = app.mount({});
  await flush();
  return { context, state: vm.$.setupState, close: () => app.unmount() };
}
async function confirmUnbind(state) {
  const pending = state.unbindLicense();
  state.finishConfirmation(true);
  await pending;
}
function hasSuccess(context) { return context.notices.some(([level]) => level === 'success'); }

after(() => { delete globalThis.__arcsoftUnbindTest; fs.rmSync(scratch, { recursive: true, force: true }); });

test('only confirms success after a fresh read reports no binding', async () => {
  const view = await mount();
  try {
    await confirmUnbind(view.state);
    assert.equal(view.state.boundLicense, null);
    assert.equal(hasSuccess(view.context), true);
    assert.equal(view.state.unbindNotice, '');
    assert.deepEqual(view.context.emitted, [null]);
    const reads = view.context.calls.filter(call => call.method === 'get');
    assert.equal(reads.length, 2);
    assert.equal(typeof reads[1].params._t, 'number');
    assert.equal(reads[1].silentError, true);
  } finally { view.close(); }
});
test('original binding still present is an explicit failure, never success', async () => {
  const view = await mount({ readback: { code: 200, data: { ...oldBinding } } });
  try {
    await confirmUnbind(view.state);
    assert.equal(view.state.boundLicense.id, 71);
    assert.equal(view.state.unbindNotice, 'arcsoftConfirmation.unbindNotApplied');
    assert.equal(hasSuccess(view.context), false);
    assert.equal(view.context.notices[0][0], 'error');
  } finally { view.close(); }
});
test('readback failure remains unknown and exposes retry instead of confirmed binding', async () => {
  const view = await mount({ readError: new Error('read failed') });
  try {
    await confirmUnbind(view.state);
    assert.equal(view.state.statusFailed, true);
    assert.equal(view.state.hasLicense, false);
    assert.equal(view.state.unbindNotice, 'arcsoftConfirmation.unbindUnverified');
    assert.equal(hasSuccess(view.context), false);
  } finally { view.close(); }
});
test('a concurrent new binding is shown with a warning', async () => {
  const view = await mount({ readback: { code: 200, data: { ...oldBinding, id: 72 } } });
  try {
    await confirmUnbind(view.state);
    assert.equal(view.state.boundLicense.id, 72);
    assert.equal(view.state.unbindNotice, 'arcsoftConfirmation.bindingChanged');
    assert.equal(hasSuccess(view.context), false);
  } finally { view.close(); }
});
test('HTML deletion responses cannot clear binding or report success', async () => {
  const view = await mount({ deletion: '<html>SPA fallback</html>', readback: { code: 200, data: { ...oldBinding } } });
  try {
    await confirmUnbind(view.state);
    assert.equal(view.state.boundLicense.id, 71);
    assert.equal(hasSuccess(view.context), false);
    assert.deepEqual(view.context.emitted, []);
    assert.equal(view.state.unbindNotice, 'arcsoftConfirmation.unbindRequestFailed');
  } finally { view.close(); }
});
test('malformed readback is not interpreted as an unbound device', async () => {
  const view = await mount({ readback: '<html>not JSON</html>' });
  try {
    await confirmUnbind(view.state);
    assert.equal(hasSuccess(view.context), false);
    assert.equal(view.state.statusFailed, true);
  } finally { view.close(); }
});
test('keeps the previous binding while readback is still pending', async () => {
  let resolveRead;
  const view = await mount({ readback: () => new Promise(resolve => { resolveRead = resolve; }) });
  try {
    const pending = view.state.unbindLicense();
    view.state.finishConfirmation(true);
    await flush();
    assert.equal(view.state.boundLicense.id, 71);
    assert.equal(view.state.unbinding, true);
    assert.equal(hasSuccess(view.context), false);
    resolveRead({ code: 200, data: null });
    await pending;
    assert.equal(view.state.boundLicense, null);
    assert.equal(hasSuccess(view.context), true);
  } finally { view.close(); }
});
test('cancelling the confirmation never issues DELETE', async () => {
  const view = await mount();
  try {
    const pending = view.state.unbindLicense();
    view.state.finishConfirmation(false);
    await pending;
    assert.equal(view.context.calls.filter(call => call.method === 'delete').length, 0);
    assert.equal(view.state.boundLicense.id, 71);
  } finally { view.close(); }
});
test('late responses after dialog unmount cannot publish success', async () => {
  let resolveRead;
  const view = await mount({ readback: () => new Promise(resolve => { resolveRead = resolve; }) });
  const pending = view.state.unbindLicense();
  view.state.finishConfirmation(true);
  await flush();
  view.close();
  resolveRead({ code: 200 });
  await pending;
  assert.equal(hasSuccess(view.context), false);
});
test('strict API validation rejects missing codes and malformed binding records', async () => {
  for (const payload of ['<html/>', null, {}, { code: 0 }, { code: '200' }]) {
    globalThis.__arcsoftUnbindTest = { request: async () => payload };
    await assert.rejects(api.unbindArcSoftLicense(42, 71), error => error.messageKey === 'arcsoftConfirmation.invalidResponse');
  }
  for (const data of [[], 'binding', {}, { id: 71 }]) {
    globalThis.__arcsoftUnbindTest = { request: async () => ({ code: 200, data }) };
    await assert.rejects(api.getArcSoftLicense(42), error => error.messageKey === 'arcsoftConfirmation.invalidResponse');
  }
  globalThis.__arcsoftUnbindTest = { request: async () => ({ code: 200 }) };
  assert.equal((await api.getArcSoftLicense(42)).code, 200);
});

import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'

test('checkup list preserves zero and uses alcohol bands without misclassifying invalid readings', async () => {
  globalThis.localStorage = { getItem: () => null }
  const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' })
  try {
    const { getContentSummary, getContentStatusClass } = await vite.ssrLoadModule('/src/utils/checkups.js')
    const row = value => ({ checkType: 'ALCOHOL', status: 0, content: JSON.stringify([{ key: 'views.alcohol.value', value, unit: 'mg/100ml' }]) })
    assert.match(getContentSummary(row(0).content), /0mg\/100ml/)
    assert.equal(getContentStatusClass(row(0))['content-normal'], true)
    assert.equal(getContentStatusClass(row('20'))['content-high'], true)
    assert.equal(getContentStatusClass(row('80'))['content-high'], true)
    assert.equal(getContentStatusClass(row(''))['content-normal'], false)
    assert.deepEqual(getContentStatusClass({ checkType: 'ALCOHOL', content: 'invalid' }), {})
    assert.equal(getContentStatusClass({ checkType: 'BP', status: 0 })['content-normal'], true)
  } finally {
    await vite.close()
  }
})

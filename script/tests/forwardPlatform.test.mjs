import assert from 'node:assert/strict'
import { switchForwardPlatform, normalizeForwardStatus } from '../../src/utils/forwardPlatform.js'

for (const platformId of [2, 0, null, '']) {
  const original = { forwardPlatformId: 1, forwardUrl: 'https://old.example/report', remark: 'keep' }
  const updated = switchForwardPlatform(original, platformId)
  assert.equal(updated.forwardUrl, null)
  assert.equal(updated.forwardPlatformId, platformId || null)
  assert.equal(updated.remark, 'keep')
  assert.equal(original.forwardUrl, 'https://old.example/report')
}
assert.equal(switchForwardPlatform({ forwardUrl: null }, 2).forwardUrl, null)
for (const status of [-1, 0, 1, 2]) assert.equal(normalizeForwardStatus(status), status)
assert.equal(normalizeForwardStatus(3), -1)
for (const status of [4, 5, 6, 7]) assert.equal(normalizeForwardStatus(status), status)
console.log('Platform route changes and legacy/new status presentation passed')

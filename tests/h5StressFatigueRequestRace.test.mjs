import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

test('H5 detail only commits the newest report request', () => {
  const source = readFileSync(
    new URL('../src/views/health/h5/detail/stress_fatigue_detail.vue', import.meta.url),
    'utf8'
  )

  assert.match(source, /const requestId = \+\+latestReportRequest/)
  assert.match(source, /if \(requestId !== latestReportRequest\) return/)
  assert.match(source, /if \(requestId === latestReportRequest\) detailLoading\.value = false/)
  assert.match(source, /onBeforeUnmount\(\(\) => \{\s*latestReportRequest \+= 1/)
})

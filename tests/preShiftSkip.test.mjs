import test from 'node:test'
import assert from 'node:assert/strict'
import { buildPreShiftResults } from '../src/utils/preShift.js'
import { buildPreShiftPsychology } from '../src/utils/preShiftPsychology.js'
import { preShiftSkipped } from '../src/utils/preShiftSkipped.js'

test('跳过清单与普通缺失严格区分，不计为正常或已检测', () => {
  const result = buildPreShiftResults({
    temperature: 36.5,
    skippedProjects: '["BLOOD_PRESSURE","PSYCHOLOGY"]',
  })
  assert.equal(result.provided, 1)
  assert.equal(result.groups[1].skipped, true)
  assert.equal(result.groups[1].metrics[0].status, 'skipped')
  assert.equal(result.normal, 1)
  assert.equal(result.attention.length, 0)
  const psychology = buildPreShiftPsychology({
    skippedProjects: '["PSYCHOLOGY"]',
  })
  assert.equal(psychology.skipped, true)
  assert.equal(psychology.available, false)
})
test('已有真实结果优先展示，伪造的跳过标记不能隐藏异常', () => {
  const result = buildPreShiftResults({
    temperature: 38,
    skippedProjects: '["TEMPERATURE"]',
  })
  assert.equal(result.groups[0].skipped, false)
  assert.equal(result.groups[0].metrics[0].status, 'high')
  assert.equal(result.attention[0].key, 'temperature')
})
test('损坏或未知跳过清单不能被当成合法跳过', () => {
  for (const raw of [
    'null',
    'broken',
    '["UNKNOWN"]',
    '["ALCOHOL","ALCOHOL"]',
    {},
  ])
    assert.equal(preShiftSkipped({ skippedProjects: raw }).size, 0)
  assert.equal(preShiftSkipped({}).size, 0)
})

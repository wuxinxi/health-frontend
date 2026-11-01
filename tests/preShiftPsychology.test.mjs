import test from 'node:test'
import assert from 'node:assert/strict'
import { buildPreShiftPsychology } from '../src/utils/preShiftPsychology.js'
import {
  buildPreShiftResults,
  buildPreShiftAnalysisMetrics,
} from '../src/utils/preShift.js'
const record = () => ({
  rppgRecordId: '123',
  psychology: {
    rppgRecordId: '123',
    available: true,
    needsReview: false,
    conclusion: '状态平稳',
    dimensions: Array.from({ length: 12 }, (_, i) => ({
      key: `dim${i}`,
      label: `维度${i}`,
      value: 90,
      level: 'HIGH',
      direction: 'HIGHER_IS_BETTER',
    })),
  },
})
test('AI 上下文排除心理和未参与项目，保留零酒精与异常生理值', () => {
  const row = {
    ...record(),
    temperature: 38.2,
    alcohol: 0,
    skippedProjects: '["BLOOD_PRESSURE"]',
  }
  assert.deepEqual(
    buildPreShiftAnalysisMetrics(row).map((x) => x.key),
    ['temperature', 'alcohol'],
  )
  assert.deepEqual(
    buildPreShiftAnalysisMetrics(row).map((x) => x.value),
    [38.2, 0],
  )
  assert.deepEqual(buildPreShiftAnalysisMetrics(record()), [])
})
test('未启用心理项目时隐藏，高分正向维度正常显示', () => {
  assert.equal(buildPreShiftPsychology({}), null)
  const result = buildPreShiftPsychology(record())
  assert.equal(result.available, true)
  assert.equal(result.needsReview, false)
  assert.equal(result.dimensions.length, 12)
})
test('不允许历史或其他记录混入本轮，也不为缺失维度补零', () => {
  for (const mutate of [
    (r) => (r.rppgRecordId = '456'),
    (r) => r.psychology.dimensions.pop(),
    (r) => (r.psychology.dimensions[1] = r.psychology.dimensions[0]),
    (r) => (r.psychology.dimensions[0].value = NaN),
    (r) => (r.psychology = null),
  ]) {
    const row = record()
    mutate(row)
    assert.equal(buildPreShiftPsychology(row).available, false)
  }
})
test('心理关注或方向缺失仅作参考，不改变整轮异常判定', () => {
  const row = record()
  row.psychology.dimensions[0].direction = 'HIGHER_IS_WORSE'
  assert.equal(buildPreShiftPsychology(row).needsReview, true)
  assert.equal(buildPreShiftResults(row).attention.length, 0)
  row.psychology.dimensions[0].direction = null
  assert.equal(buildPreShiftPsychology(row).dimensions[0].known, false)
  assert.equal(buildPreShiftPsychology(row).needsReview, true)
})
test('心理记录不可用不会抹掉同轮生理值', () => {
  const result = buildPreShiftResults({
    temperature: 36.5,
    rppgRecordId: '123',
  })
  assert.equal(result.groups[0].metrics[0].value, 36.5)
  assert.equal(result.attention.length, 0)
})

test('心理参考不增加正常数或缺失数，也不能掩盖实际体温异常', () => {
  const base = { temperature: 36.5 }
  const normal = buildPreShiftResults(base)
  const row = { ...record(), ...base }
  row.psychology.needsReview = true
  row.psychology.dimensions[0].direction = 'HIGHER_IS_WORSE'
  const result = buildPreShiftResults(row)
  assert.equal(result.normal, normal.normal)
  assert.equal(result.missing, normal.missing)
  assert.equal(result.provided, normal.provided)
  assert.equal(result.attention.length, 0)
  const abnormal = buildPreShiftResults({ ...row, temperature: 38.2 })
  assert.deepEqual(
    abnormal.attention.map((x) => x.key),
    ['temperature'],
  )
})

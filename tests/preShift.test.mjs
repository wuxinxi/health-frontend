import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  PRE_SHIFT_GROUPS,
  buildPreShiftResults,
  buildPreShiftChart,
  sortPreShiftRecords,
} from '../src/utils/preShift.js'

const metric = (key) =>
  PRE_SHIFT_GROUPS.flatMap((group) => group.metrics).find(
    (item) => item.key === key,
  )
const status = (key, value) =>
  buildPreShiftResults({ [key]: value })
    .groups.flatMap((group) => group.metrics)
    .find((item) => item.key === key).status

test('岗检结果使用后端实际字段，并区分两台设备返回的心率', () => {
  const result = buildPreShiftResults({
    temperature: 36.5,
    systolicPressure: 118,
    diastolicPressure: 76,
    heartRate: 72,
    bloodOxygenSaturation: 98,
    heartRate2: 79,
    alcohol: '000.0',
  })
  assert.equal(result.provided, 4)
  assert.equal(result.normal, 7)
  assert.equal(result.missing, 0)
  assert.equal(result.attention.length, 0)
  assert.equal(result.groups[1].metrics[2].value, 72)
  assert.equal(result.groups[2].metrics[1].value, 79)
  assert.equal(result.groups[3].metrics[0].display, '0')
})

test('缺失、错误和零值不会被当作正常检测', () => {
  const result = buildPreShiftResults({})
  assert.equal(result.normal, 0)
  assert.equal(result.provided, 0)
  assert.equal(result.missing, 7)
  for (const value of [null, undefined, '', '  '])
    assert.equal(status('temperature', value), 'missing')
  for (const value of [false, [], {}, '36.5x', Infinity, 0, -1])
    assert.equal(status('temperature', value), 'invalid')
  assert.equal(status('alcohol', 0), 'normal')
  assert.equal(status('alcohol', ''), 'missing')
})

test('参考范围边界与 App 岗检规则一致，酒精 20 和 80 分档准确', () => {
  for (const key of [
    'temperature',
    'systolicPressure',
    'diastolicPressure',
    'heartRate',
    'bloodOxygenSaturation',
    'heartRate2',
  ]) {
    const [min, max] = metric(key).range
    assert.equal(status(key, min), 'normal')
    assert.equal(status(key, max), 'normal')
    assert.equal(status(key, min - 0.01), 'low')
    assert.equal(status(key, max + 0.01), 'high')
  }
  assert.equal(status('alcohol', '19.99'), 'normal')
  assert.equal(status('alcohol', '20'), 'alcoholRisk')
  assert.equal(status('alcohol', '79.99'), 'alcoholRisk')
  assert.equal(status('alcohol', '80'), 'alcoholHigh')
})

test('趋势按时间排序，不同单位不会共轴，缺失值不会补零', () => {
  const records = [
    {
      recordId: '9007199254740993',
      measuredAt: '2026-10-21 10:00:00',
      systolicPressure: 118,
      diastolicPressure: 76,
      heartRate: 72,
      alcohol: '0',
    },
    {
      recordId: '9007199254740992',
      measuredAt: '2026-10-21 10:00:00',
      systolicPressure: null,
      diastolicPressure: '',
      alcohol: '',
    },
  ]
  assert.equal(sortPreShiftRecords(records)[0].recordId, '9007199254740992')
  assert.equal(records[0].recordId, '9007199254740993', '排序不修改输入')
  const pressure = buildPreShiftChart(records, 'pressure')
  assert.equal(pressure.datasets.length, 2)
  assert.deepEqual(pressure.datasets[0].data, [null, 118])
  assert.deepEqual(buildPreShiftChart(records, 'alcohol').datasets[0].data, [
    null,
    0,
  ])
})

test('岗检入口可从检测记录跳转，旧设备入口仍然保留', async () => {
  const { getCheckupDetailPath } = await import(
    '../src/config/checkupRoutes.js'
  )
  assert.equal(
    getCheckupDetailPath('PRE_SHIFT', '9007199254740993'),
    '/medical/preShift/9007199254740993',
  )
  assert.equal(getCheckupDetailPath('BP', 12), '/medical/bp/12')
  assert.equal(getCheckupDetailPath('ALCOHOL', 13), '/medical/alcohol/13')
  const routes = readFileSync(
    new URL('../src/router/index.js', import.meta.url),
    'utf8',
  )
  assert.match(routes, /views\/health\/details\/preShift\/index\.vue/)
  const zh = JSON.parse(
    readFileSync(
      new URL('../src/language/zh_CN.json', import.meta.url),
      'utf8',
    ),
  )
  const en = JSON.parse(
    readFileSync(
      new URL('../src/language/en_US.json', import.meta.url),
      'utf8',
    ),
  )
  assert.deepEqual(
    Object.keys(zh.preShift).sort(),
    Object.keys(en.preShift).sort(),
  )
  assert.deepEqual(
    Object.keys(zh.preShift.status).sort(),
    Object.keys(en.preShift.status).sort(),
  )
})

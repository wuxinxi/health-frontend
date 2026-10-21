import test from 'node:test'
import assert from 'node:assert/strict'
import { ALCOHOL_UNIT, buildAlcoholChart, formatAlcoholValue, getAlcoholLevel, parseAlcoholValue, sortAlcoholRecords } from '../src/utils/alcohol.js'
import { getCheckupDetailPath } from '../src/config/checkupRoutes.js'

test('alcohol bands match App boundaries, including zero and decimal readings', () => {
  for (const [value, level] of [[0, 'below20'], ['0.00', 'below20'], ['19.999', 'below20'],
    [20, 'from20to80'], ['79.999', 'from20to80'], ['80.00', 'atLeast80'], [120, 'atLeast80']]) {
    assert.equal(getAlcoholLevel(value), level)
  }
  assert.equal(formatAlcoholValue('0.00'), '0.00')
  assert.equal(ALCOHOL_UNIT, 'mg/100ml')
})

test('missing, negative, and malformed readings stay unknown, never zero', () => {
  for (const value of [null, undefined, '', ' ', -1, '-1', NaN, Infinity, true, {}, [], '20mg', '0x20']) {
    assert.equal(parseAlcoholValue(value), null)
    assert.equal(getAlcoholLevel(value), 'unknown')
    assert.equal(formatAlcoholValue(value), '—')
  }
})

test('trend data is chronological and immutable, preserves gaps and large IDs', () => {
  const records = [
    { recordId: '9007199254740993', measuredAt: '2026-10-17 12:00:00', value: '80' },
    { recordId: '1', measuredAt: '2026-10-15 12:00:00', value: 0 },
    { recordId: '9007199254740992', measuredAt: '2026-10-17 12:00:00', value: '' },
  ]
  const original = structuredClone(records)
  const sorted = sortAlcoholRecords(records)
  assert.deepEqual(sorted.map(item => item.recordId), ['1', '9007199254740992', '9007199254740993'])
  assert.deepEqual(records, original)
  assert.deepEqual(buildAlcoholChart(records, 'Alcohol').datasets[0].data, [0, null, 80])
  assert.deepEqual(sortAlcoholRecords(null), [])
  assert.equal(getCheckupDetailPath('ALCOHOL', 42), '/medical/alcohol/42')
})

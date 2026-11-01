import { preShiftSkipped } from './preShiftSkipped.js'
const POSITIVE = new Set(['HIGHER_IS_BETTER', 'POSITIVE'])
const BURDEN = new Set([
  'HIGHER_IS_WORSE',
  'NEGATIVE',
  'HIGHER_MEANS_MORE_BURDEN',
])
const LEVELS = new Set(['LOW', 'MODERATE', 'MEDIUM', 'HIGH'])

const code = (value) =>
  typeof value === 'string' ? value.trim().toUpperCase() : null
const id = (value) => {
  if (typeof value === 'number' && !Number.isSafeInteger(value)) return null
  const text = String(value ?? '')
  return /^[1-9]\d*$/.test(text) ? text : null
}

/** 只显示当前岗检接口携带的关联结果；缺少完整十二维时明确受限，不取历史最新记录兜底。 */
export function buildPreShiftPsychology(record = {}) {
  const raw = record?.psychology
  if (
    preShiftSkipped(record).has('PSYCHOLOGY') &&
    record?.rppgRecordId == null &&
    raw == null
  )
    return {
      available: false,
      needsReview: false,
      skipped: true,
      conclusion: '',
      summary: '',
      dimensions: [],
    }
  if (record?.rppgRecordId == null && raw == null) return null
  const unavailable = {
    available: false,
    needsReview: true,
    conclusion: '',
    summary: '',
    dimensions: [],
  }
  if (
    !raw ||
    typeof raw !== 'object' ||
    raw.available !== true ||
    !id(raw.rppgRecordId)
  )
    return unavailable
  if (
    record.rppgRecordId != null &&
    id(record.rppgRecordId) !== id(raw.rppgRecordId)
  )
    return unavailable
  if (
    typeof raw.conclusion !== 'string' ||
    !raw.conclusion.trim() ||
    !Array.isArray(raw.dimensions) ||
    raw.dimensions.length !== 12
  )
    return unavailable
  const keys = new Set()
  const dimensions = []
  for (const row of raw.dimensions) {
    if (
      !row ||
      typeof row.key !== 'string' ||
      !row.key.trim() ||
      typeof row.label !== 'string' ||
      !row.label.trim() ||
      keys.has(row.key) ||
      typeof row.value !== 'number' ||
      !Number.isFinite(row.value) ||
      row.value < 0 ||
      row.value > 100
    )
      return unavailable
    keys.add(row.key)
    const direction = code(row.direction)
    const level = code(row.level)
    const known =
      (POSITIVE.has(direction) || BURDEN.has(direction)) && LEVELS.has(level)
    const attention =
      BURDEN.has(direction) && ['MODERATE', 'MEDIUM', 'HIGH'].includes(level)
    dimensions.push({
      key: row.key,
      label: row.label,
      value: row.value,
      known,
      attention,
    })
  }
  return {
    available: true,
    needsReview:
      raw.needsReview === true ||
      dimensions.some((row) => !row.known || row.attention),
    conclusion: raw.conclusion.trim().slice(0, 60),
    summary:
      typeof raw.summary === 'string' ? raw.summary.trim().slice(0, 1600) : '',
    dimensions,
  }
}

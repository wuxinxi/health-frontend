export const ALCOHOL_UNIT = 'mg/100ml'

export function parseAlcoholValue(value) {
  if (typeof value !== 'number' && typeof value !== 'string') return null
  if (typeof value === 'string' && !/^\d+(?:\.\d+)?$/.test(value.trim())) return null
  const number = Number(value)
  return Number.isFinite(number) && number >= 0 ? number : null
}

// App 的三档颜色边界；不使用浮点近似区间判定临界值。
export function getAlcoholLevel(value) {
  const number = parseAlcoholValue(value)
  if (number === null) return 'unknown'
  if (number < 20) return 'below20'
  if (number < 80) return 'from20to80'
  return 'atLeast80'
}

export const alcoholLevelTypes = {
  unknown: 'info', below20: 'success', from20to80: 'warning', atLeast80: 'danger',
}

export function formatAlcoholValue(value) {
  return parseAlcoholValue(value) === null ? '—' : String(value).trim()
}

export function sortAlcoholRecords(records) {
  if (!Array.isArray(records)) return []
  return records.filter(record => record && typeof record === 'object').slice().sort((a, b) => {
    const dateOrder = String(a.measuredAt || '').localeCompare(String(b.measuredAt || ''))
    // Long ID 按十进制字符串比较，避免转换成 Number 后精度丢失。
    const aId = String(a.recordId ?? '')
    const bId = String(b.recordId ?? '')
    return dateOrder || aId.length - bId.length || aId.localeCompare(bId)
  })
}

export function buildAlcoholChart(records, label) {
  const sorted = sortAlcoholRecords(records)
  return {
    labels: sorted.map(item => item.measuredAt || '—'),
    datasets: [{
      label: `${label} (${ALCOHOL_UNIT})`,
      data: sorted.map(item => parseAlcoholValue(item.value)),
      borderColor: '#2b7de9',
    }],
  }
}

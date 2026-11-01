import { preShiftSkipped } from './preShiftSkipped.js'
import { getAlcoholLevel, parseAlcoholValue } from './alcohol.js'

// 岗检沿用 App 的参考范围；普通体检的体温范围不受此配置影响。
export const PRE_SHIFT_GROUPS = [
  {
    key: 'temperature',
    label: 'route.temperature',
    metrics: [
      {
        key: 'temperature',
        label: 'views.temperature.indicators.temperature',
        unit: '℃',
        range: [35.5, 37],
        color: '#e49343',
      },
    ],
  },
  {
    key: 'pressure',
    label: 'route.bp',
    metrics: [
      {
        key: 'systolicPressure',
        label: 'views.bp.indicators.systolic',
        unit: 'mmHg',
        range: [90, 140],
        color: '#2b7de9',
      },
      {
        key: 'diastolicPressure',
        label: 'views.bp.indicators.diastolic',
        unit: 'mmHg',
        range: [60, 90],
        color: '#7b6de8',
      },
      {
        key: 'heartRate',
        label: 'views.bp.indicators.heartRate',
        unit: 'bpm',
        range: [60, 100],
        color: '#e49343',
      },
    ],
  },
  {
    key: 'oxygen',
    label: 'route.spo',
    metrics: [
      {
        key: 'bloodOxygenSaturation',
        label: 'views.spo2.indicators.bloodOxygenSaturation',
        unit: '%',
        range: [95, 100],
        color: '#18a68b',
      },
      {
        key: 'heartRate2',
        label: 'views.spo2.indicators.heartRate',
        unit: 'bpm',
        range: [60, 100],
        color: '#e49343',
      },
    ],
  },
  {
    key: 'alcohol',
    label: 'route.alcohol',
    metrics: [
      {
        key: 'alcohol',
        label: 'views.alcohol.value',
        unit: 'mg/100ml',
        range: [0, 20],
        color: '#2b7de9',
      },
    ],
  },
]

export const PRE_SHIFT_STATUS_TYPES = {
  normal: 'success',
  low: 'warning',
  high: 'danger',
  alcoholRisk: 'warning',
  alcoholHigh: 'danger',
  missing: 'info',
  invalid: 'warning',
  review: 'warning',
  unavailable: 'info',
  skipped: 'info',
}

/** 严格区分缺失、无效及真实的 0，酒精零值不能被当成未检测。 */
export function parsePreShiftValue(value) {
  if (typeof value !== 'number' && typeof value !== 'string') return null
  if (typeof value === 'string' && !/^-?\d+(?:\.\d+)?$/.test(value.trim()))
    return null
  const number = Number(value)
  return Number.isFinite(number) ? number : null
}

/** 按指标范围逐项标记，缺失结果不能计入正常数量。 */
export function getPreShiftMetricStatus(value, metric) {
  if (
    value === null ||
    value === undefined ||
    (typeof value === 'string' && !value.trim())
  )
    return 'missing'
  const number = parsePreShiftValue(value)
  if (
    number === null ||
    number < 0 ||
    (number === 0 && metric.key !== 'alcohol')
  )
    return 'invalid'
  if (metric.key === 'alcohol') {
    return {
      below20: 'normal',
      from20to80: 'alcoholRisk',
      atLeast80: 'alcoholHigh',
      unknown: 'invalid',
    }[getAlcoholLevel(value)]
  }
  if (number < metric.range[0]) return 'low'
  if (number > metric.range[1]) return 'high'
  return 'normal'
}

/** 仅实际生理指标参与异常汇总；心理参考和跳过项不计正常、异常或待复核。空项目保持未提供显示。 */
export function buildPreShiftResults(record = {}) {
  const skipped = preShiftSkipped(record)
  const projectKeys = {
    temperature: 'TEMPERATURE',
    pressure: 'BLOOD_PRESSURE',
    oxygen: 'BLOOD_OXYGEN',
    alcohol: 'ALCOHOL',
  }
  const groups = PRE_SHIFT_GROUPS.map((group) => ({
    ...group,
    skipped:
      skipped.has(projectKeys[group.key]) &&
      group.metrics.every((metric) => record?.[metric.key] == null),
    metrics: group.metrics.map((metric) => {
      const raw = record?.[metric.key]
      const value = parsePreShiftValue(raw)
      return {
        ...metric,
        value,
        status:
          skipped.has(projectKeys[group.key]) &&
          group.metrics.every((item) => record?.[item.key] == null)
            ? 'skipped'
            : getPreShiftMetricStatus(raw, metric),
        display: value === null ? '—' : String(value),
      }
    }),
  }))
  const metrics = groups.flatMap((group) => group.metrics)
  const attention = metrics.filter(
    (metric) => !['normal', 'missing', 'skipped'].includes(metric.status),
  )
  return {
    groups,
    attention,
    skipped: skipped.size,
    provided: groups.filter((group) =>
      group.metrics.some(
        (metric) => !['missing', 'skipped'].includes(metric.status),
      ),
    ).length,
    normal: metrics.filter((metric) => metric.status === 'normal').length,
    missing: metrics.filter((metric) => metric.status === 'missing').length,
  }
}

/** AI 上下文只取本轮实际生理值；零酒精有效，跳过、未提供和心理参考不能拼入。 */
export function buildPreShiftAnalysisMetrics(record = {}) {
  return buildPreShiftResults(record)
    .groups.flatMap((group) => group.metrics)
    .filter(
      (metric) =>
        metric.value !== null &&
        !['missing', 'invalid', 'skipped'].includes(metric.status),
    )
}

/** 最近记录按时间升序展示，同一时间使用十进制 ID 排序，避免 Long 转 Number 丢失精度。 */
export function sortPreShiftRecords(records) {
  if (!Array.isArray(records)) return []
  return records
    .filter((row) => row && typeof row === 'object' && !Array.isArray(row))
    .slice()
    .sort((a, b) => {
      const order = String(a.measuredAt || '').localeCompare(
        String(b.measuredAt || ''),
      )
      const left = String(a.recordId ?? '')
      const right = String(b.recordId ?? '')
      return order || left.length - right.length || left.localeCompare(right)
    })
}

/** 不把不同单位混在一张趋势图中；无效或缺失读数使用断点，而不是补零。 */
export function buildPreShiftChart(
  records,
  groupKey,
  translate = (key) => key,
) {
  const rows = sortPreShiftRecords(records)
  const group =
    PRE_SHIFT_GROUPS.find((item) => item.key === groupKey) ||
    PRE_SHIFT_GROUPS[0]
  return {
    labels: rows.map((row) => row.measuredAt || '—'),
    datasets: group.metrics
      .filter((metric) => metric.unit === group.metrics[0].unit)
      .map((metric) => ({
        label: `${translate(metric.label)} (${metric.unit})`,
        borderColor: metric.color,
        data: rows.map((row) => {
          const value =
            metric.key === 'alcohol'
              ? parseAlcoholValue(row[metric.key])
              : parsePreShiftValue(row[metric.key])
          return value !== null && (metric.key === 'alcohol' || value > 0)
            ? value
            : null
        }),
      })),
  }
}

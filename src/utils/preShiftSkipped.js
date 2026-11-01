const PROJECTS = new Set([
  'TEMPERATURE',
  'BLOOD_PRESSURE',
  'BLOOD_OXYGEN',
  'ALCOHOL',
  'PSYCHOLOGY',
])

/** 只认接口明确保存的跳过标记，不从缺失数值推断跳过。损坏清单保持普通缺失显示。 */
export function preShiftSkipped(record = {}) {
  try {
    const raw = record?.skippedProjects
    if (raw == null) return new Set()
    const rows = typeof raw === 'string' ? JSON.parse(raw) : raw
    if (
      !Array.isArray(rows) ||
      rows.some((key) => !PROJECTS.has(key)) ||
      new Set(rows).size !== rows.length
    )
      return new Set()
    return new Set(rows)
  } catch {
    return new Set()
  }
}

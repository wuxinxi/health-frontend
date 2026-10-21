import { getIndicatorRange } from '@/config/indicatorRanges'
import i18n, { symptomLabel } from '@/language'
import { getAlcoholLevel } from '@/utils/alcohol'

export function getContentSummary(content) {
  if (!content) return ''
  try {
    const parsedContent = JSON.parse(content)
    return parsedContent
      .map((item) => {
        if (item.key === 'views.mediaDiagnosis.userSymptoms') {
          return handleMediaDiagnosis(item)
        }
        const key = i18n.global.t(item.key) || item.key
        const value = item.value ?? ''
        const unit = item.unit || ''
        return `${key}: ${value}${unit}`
      })
      .join('; ')
  } catch (e) {
    // 如果解析失败，返回原始内容
    return content
  }
}

/**
 * 判断 content 是否有低于/高于/正常标准
 * @param {Array} content - 指标数组
 * @param {String} checkType - 检查类型
 * @param {String} gender - 性别（如有性别区分的标准）
 * @returns {'low'|'high'|'normal'}
 */
export function getContentStatus(content, checkType, gender) {
  if (!Array.isArray(content)) return 'normal'
  const indicatorRanges = getIndicatorRange(checkType)
  if (!indicatorRanges) return 'normal'

  let hasLow = false
  let hasHigh = false

  for (const item of content) {
    const key = i18n.global.t(item.key)
    const value = item.value
    if (!indicatorRanges[key]) continue

    let range = indicatorRanges[key].normal
    // 性别区分
    if (indicatorRanges[key].gender && gender) {
      range = indicatorRanges[key].gender[gender === '0' ? 'male' : 'female']
    }
    if (!range) continue

    const numValue = parseFloat(value)
    if (isNaN(numValue)) continue

    if (numValue < range[0]) hasLow = true
    else if (numValue > range[1]) hasHigh = true
  }

  if (hasLow) return 'low'
  if (hasHigh) return 'high'
  return 'normal'
}

// 先根据后端的 status 判断，再根据 content 判断
export function getContentStatusClass(row) {
  if (row.checkType === 'ALCOHOL') {
    try {
      const content = typeof row.content === 'string' ? JSON.parse(row.content) : row.content
      const value = Array.isArray(content) ? content.find(item => item.key === 'views.alcohol.value')?.value : null
      const level = getAlcoholLevel(value)
      return {
        'content-normal': level === 'below20',
        'content-high': level === 'from20to80' || level === 'atLeast80',
      }
    } catch {
      return {}
    }
  }
  const statusCode = row.status
  if (statusCode !== null && statusCode !== undefined && statusCode !== 2) {
    const status = statusCode === 0 ? 'normal' : 'low'
    return {
      'content-low': status === 'low',
      'content-high': status === 'high',
      'content-normal': status === 'normal',
    }
  }

  // content 可能是字符串，需要转成对象
  let contentArr = row.content
  if (typeof contentArr === 'string') {
    try {
      contentArr = JSON.parse(contentArr)
    } catch {
      contentArr = []
    }
  }
  // row.gender 可能是 '男'/'女' 或 'male'/'female'
  const status = getContentStatus(contentArr, row.checkType, row.gender)
  return {
    'content-low': status === 'low',
    'content-high': status === 'high',
    'content-normal': status === 'normal',
  }
}

// @deprecated
export function getContentSummaryCssStyle(content, checkType) {
  if (!content) return ''
  try {
    const parsedContent = JSON.parse(content)
    return parsedContent.map((item) => {
      if (item.key === 'views.mediaDiagnosis.userSymptoms') {
        return null
      }
      const key = i18n.global.t(item.key) || item.key

      const indicatorRange = getIndicatorRange(checkType)
      if (indicatorRange) {
        const normalRange = indicatorRange[key].normal
        if (normalRange) {
          const value = item.values || '-1'
          const numValue = Number(value)
          if (numValue === -1) {
            return null
          }
          if (Array.isArray(normalRange)) {
            if (numValue < normalRange[0]) {
              return 'low'
            }
            if (numValue > normalRange[1]) {
              return 'high'
            }
            return 'normal'
          }
        }
      }
      return null
    })
  } catch (e) {
    return null
  }
}

function handleMediaDiagnosis(item) {
  const key = i18n.global.t(item.key) || item.key
  const value = item.value || ''
  if (value === '') return key
  try {
    const values = value.slice(1, -1).split(', ')
    const result = values.map((val) => symptomLabel(val)).join('; ')
    return `${key}: ${result}`
  } catch (e) {
    return key
  }
}

/**
 * 判断值在区间内的状态
 * @param {Object} params
 * @param {String} checkType 检查类型
 * @param {String} indicator 指标名
 * @param {Number} value 检查值
 * @param {Number} [gender] 性别，
 * @returns {Number} -1: 低于正常, 0: 正常, 1: 高于正常, null: 无法判断
 */
export function getIndicatorStatus({ checkType, indicator, value, gender }) {
  const ranges = getIndicatorRange(checkType)
  if (!ranges || !ranges[indicator]) return null

  let normalRange = ranges[indicator].normal
  // 如果有性别区分
  if (gender && ranges[indicator].gender && ranges[indicator].gender[gender]) {
    normalRange = ranges[indicator].gender[gender]
  }
  if (!normalRange || normalRange.length !== 2) return null

  const [low, high] = normalRange
  if (value < low) return -1
  if (value > high) return 1
  return 0
}

/**
 * 判断检测结果的状态
 * @param {string} value - 结果描述文本
 * @returns {number|null} - 阳性状态返回1，阴性返回0，无法判断返回null
 */
export function determineResultStatus(value) {
  if (value.includes('阳性')) return -2
  if (value.includes('阴性')) return 0
  return null
}

export function getEcgStatusClass(ecgIndicatorRanges, key, value) {
  const range = ecgIndicatorRanges[key]?.normal || [0, 0]
  if (!range || range.length !== 2) return null

  if (value < range[0]) return -1
  if (value > range[1]) return 1
  return 0
}

// 根据BMI获取对应的状态
export function getBmiStatus(bmi) {
  if (!bmi || bmi === undefined) return null
  if (bmi < 18.5) return -1
  if (bmi > 24.9) return 1
  return 0
}

// 根据体脂率获取对应的状态
export function getBodyFatStatus(bodyFat, gender) {
  if (!bodyFat || bodyFat === undefined) return null
  // 0 男 1 女
  if (gender == 'male' || gender == '0') {
    if (bodyFat < 10) return -1
    if (bodyFat > 20) return 1
  } else {
    if (bodyFat < 20) return -1
    if (bodyFat > 30) return 1
  }
  return 0
}

// 根据内脏脂肪等级获取对应的状态
export function getVisfatStatus(visfat) {
  if (!visfat || visfat === undefined) return null
  if (visfat < 1) return -1
  if (visfat < 10) return 0
  return 1
}

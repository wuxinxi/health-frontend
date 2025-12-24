import { CHECK_TYPE } from '@/constants/check_type_constants'
import i18n from '@/language'

//  血脂
export const bfIndicatorRanges = {
  [i18n.global.t('views.bf.indicators.cholesterol')]: {
    normal: [3.1, 5.2],
  },
  [i18n.global.t('views.bf.indicators.hdl')]: {
    normal: [1.0, 2.0],
  },
  [i18n.global.t('views.bf.indicators.ldl')]: {
    normal: [0, 3.4],
  },
  [i18n.global.t('views.bf.indicators.trig')]: {
    normal: [0.4, 1.7],
  },
}

export const bfReferenceData = ref([
  {
    index: i18n.global.t('views.bf.indicators.cholesterol'),
    low: '< 3.1',
    normal: '3.1-5.2',
    high: '> 5.2',
    description: i18n.global.t('views.bf.descriptions.cholesterol'),
  },
  {
    index: i18n.global.t('views.bf.indicators.hdl'),
    low: '< 1.0',
    normal: '1.0-2.0',
    high: '> 2.0',
    description: i18n.global.t('views.bf.descriptions.hdl'),
  },
  {
    index: i18n.global.t('views.bf.indicators.ldl'),
    low: '< 0',
    normal: '0-3.4',
    high: '> 3.4',
    description: i18n.global.t('views.bf.descriptions.ldl'),
  },
  {
    index: i18n.global.t('views.bf.indicators.trig'),
    low: '< 0.4',
    normal: '0.4-1.7',
    high: '> 1.7',
    description: i18n.global.t('views.bf.descriptions.trig'),
  },
])

// 血压
export const bpIndicatorRanges = {
  [i18n.global.t('views.bp.indicators.systolic')]: {
    normal: [90, 140],
  },
  [i18n.global.t('views.bp.indicators.diastolic')]: {
    normal: [60, 90],
  },
  [i18n.global.t('views.bp.indicators.heartRate')]: {
    normal: [60, 100],
  },
}

export const bpReferenceData = ref([
  {
    index: i18n.global.t('views.bp.indicators.systolic'),
    low: '< 90 mmHg',
    normal: '90-140 mmHg',
    high: '> 140 mmHg',
    description: i18n.global.t('views.bp.descriptions.systolic'),
  },
  {
    index: i18n.global.t('views.bp.indicators.diastolic'),
    low: '< 60 mmHg',
    normal: '60-90 mmHg',
    high: '> 90 mmHg',
    description: i18n.global.t('views.bp.descriptions.diastolic'),
  },
  {
    index: i18n.global.t('views.bp.indicators.heartRate'),
    low: '< 60 ' + i18n.global.t('views.bp.units.bpm'),
    normal: '60-100 ' + i18n.global.t('views.bp.units.bpm'),
    high: '> 100 ' + i18n.global.t('views.bp.units.bpm'),
    description: i18n.global.t('views.bp.descriptions.heartRate'),
  },
])

// 血糖
export const bsIndicatorRanges = {
  [i18n.global.t('views.bs.indicators.bs')]: {
    normal: [3.9, 6.1],
  },
}

export const bsReferenceData = ref([
  {
    index: i18n.global.t('views.bs.ranges.fasting.title'),
    low: '< 3.9',
    normal: '3.9-6.1',
    high: '> 6.1',
    description: i18n.global.t('views.bs.ranges.fasting.description'),
  },
  {
    index: i18n.global.t('views.bs.ranges.postprandial.title'),
    low: '< 3.9',
    normal: '3.9-7.8',
    high: '> 7.8',
    description: i18n.global.t('views.bs.ranges.postprandial.description'),
  },
  {
    index: i18n.global.t('views.bs.ranges.random.title'),
    low: '< 3.9',
    normal: '3.9-11.1',
    high: '> 11.1',
    description: i18n.global.t('views.bs.ranges.random.description'),
  },
])

// 胆固醇
export const choIndicatorRanges = {
  [i18n.global.t('views.cho.indicators.cholesterol')]: {
    normal: [3.1, 5.2],
  },
}

export const choReferenceData = ref([
  {
    index: i18n.global.t('views.cho.indicators.cholesterol'),
    low: '< 3.1',
    normal: '3.1-5.2',
    high: '> 5.7',
    description: i18n.global.t('views.cho.ranges.cholesterol.description'),
  },
])

// 血红蛋白
export const hemoglobinIndicatorRanges = {
  [i18n.global.t('views.hemoglobin.indicators.hb')]: {
    normal: [130, 175], // 男性范围，女性范围为[115, 150]
    gender: {
      male: [130, 175],
      female: [115, 150],
    },
  },
  [i18n.global.t('views.hemoglobin.indicators.hct')]: {
    normal: [40, 50], // 男性范围，女性范围为[35, 45]
    gender: {
      male: [40, 50],
      female: [35, 45],
    },
  },
}

export const hemoglobinReferenceData = ref([
  {
    index: i18n.global.t('views.hemoglobin.referenceData.male.hb.index'),
    low: '< 130 g/L',
    normal: '130-175 g/L',
    high: '> 175 g/L',
    description: i18n.global.t(
      'views.hemoglobin.referenceData.male.hb.description'
    ),
  },
  {
    index: i18n.global.t('views.hemoglobin.referenceData.female.hb.index'),
    low: '< 115 g/L',
    normal: '115-150 g/L',
    high: '> 150 g/L',
    description: i18n.global.t(
      'views.hemoglobin.referenceData.female.hb.description'
    ),
  },
  {
    index: i18n.global.t('views.hemoglobin.referenceData.male.hct.index'),
    low: '< 40%',
    normal: '40-50%',
    high: '> 50%',
    description: i18n.global.t(
      'views.hemoglobin.referenceData.male.hct.description'
    ),
  },
  {
    index: i18n.global.t('views.hemoglobin.referenceData.female.hct.index'),
    low: '< 35%',
    normal: '35-45%',
    high: '> 45%',
    description: i18n.global.t(
      'views.hemoglobin.referenceData.female.hct.description'
    ),
  },
])

// 血氧
export const spo2IndicatorRanges = {
  [i18n.global.t('views.spo2.indicators.bloodOxygenSaturation')]: {
    normal: [95, 100],
  },
  [i18n.global.t('views.spo2.indicators.heartRate')]: {
    normal: [60, 100],
  },
}

export const spo2ReferenceData = ref([
  {
    index: i18n.global.t('views.spo2.indicators.bloodOxygenSaturation'),
    low: '< 95%',
    normal: '95-100%',
    high: '-',
    description: i18n.global.t('views.spo2.descriptions.bloodOxygenSaturation'),
  },
  {
    index: i18n.global.t('views.spo2.indicators.heartRate'),
    low: '< 60',
    normal: '60-100',
    high: '> 100',
    description: i18n.global.t('views.spo2.descriptions.heartRate'),
  },
])

// 体温
export const temperatureIndicatorRanges = {
  [i18n.global.t('views.temperature.indicators.temperature')]: {
    normal: [35.8, 37.2],
  },
}

export const temperatureReferenceData = ref([
  {
    index: i18n.global.t('views.temperature.indicators.temperature'),
    low: '< 35.8°C',
    normal: '35.8-37.2°C',
    high: '> 37.2°C',
    description: i18n.global.t('views.temperature.referenceData.description'),
  },
])

// 尿酸
export const uaIndicatorRanges = {
  [i18n.global.t('views.ua.indicators.ua')]: {
    normal: [210, 420], // 男性范围，女性范围为[150, 360]
    gender: {
      male: [210, 420],
      female: [150, 360],
    },
  },
}

export const uaReferenceData = ref([
  {
    index: i18n.global.t('views.ua.referenceData.male.index'),
    low: '< 210 μmol/L',
    normal: '210-420 μmol/L',
    high: '> 420 μmol/L',
    description: i18n.global.t('views.ua.referenceData.description'),
  },
  {
    index: i18n.global.t('views.ua.referenceData.female.index'),
    low: '< 150 μmol/L',
    normal: '150-360 μmol/L',
    high: '> 360 μmol/L',
    description: i18n.global.t('views.ua.referenceData.description'),
  },
])

// 腰臀比
export const whrIndicatorRanges = {
  [i18n.global.t('views.whr.indicators.waistLine')]: { normal: [70, 85] },
  [i18n.global.t('views.whr.indicators.hipLine')]: { normal: [90, 100] },
  [i18n.global.t('views.whr.indicators.ratio')]: { normal: [0.75, 0.85] },
  default: { normal: [0, 100] },
}

export const whrReferenceData = ref([
  {
    index: i18n.global.t('views.whr.indicators.waistLine'),
    low: '< 70',
    normal: '70-85',
    high: '> 85',
    description: i18n.global.t('views.whr.descriptions.waistLine'),
  },
  {
    index: i18n.global.t('views.whr.indicators.hipLine'),
    low: '< 90',
    normal: '90-100',
    high: '> 100',
    description: i18n.global.t('views.whr.descriptions.hipLine'),
  },
  {
    index: i18n.global.t('views.whr.indicators.ratio'),
    low: '< 0.75',
    normal: '0.75-0.85',
    high: '> 0.85',
    description: i18n.global.t('views.whr.descriptions.ratio'),
  },
])

// 尿常规
export const urineIndicatorRanges = {
  [i18n.global.t('views.urine.specificGravity')]: { normal: [1.003, 1.03] },
  [i18n.global.t('views.urine.ph')]: { normal: [4.6, 8.0] },
}

export const urineReferenceData = ref([
  {
    index: i18n.global.t('views.urine.bilirubin'),
    low: '-',
    normal: i18n.global.t('views.urine.negative'),
    high: i18n.global.t('views.urine.positive'),
    description: i18n.global.t('views.urine.bilirubinDescription'),
  },
  {
    index: i18n.global.t('views.urine.occultBlood'),
    low: '-',
    normal: i18n.global.t('views.urine.negative'),
    high: i18n.global.t('views.urine.positive'),
    description: i18n.global.t('views.urine.occultBloodDescription'),
  },
  {
    index: i18n.global.t('views.urine.glucose'),
    low: '-',
    normal: i18n.global.t('views.urine.negative'),
    high: i18n.global.t('views.urine.positive'),
    description: i18n.global.t('views.urine.glucoseDescription'),
  },
  {
    index: i18n.global.t('views.urine.leukocytes'),
    low: '-',
    normal: i18n.global.t('views.urine.negative'),
    high: i18n.global.t('views.urine.positive'),
    description: i18n.global.t('views.urine.leukocytesDescription'),
  },
  {
    index: i18n.global.t('views.urine.nitrite'),
    low: '-',
    normal: i18n.global.t('views.urine.negative'),
    high: i18n.global.t('views.urine.positive'),
    description: i18n.global.t('views.urine.nitriteDescription'),
  },
  {
    index: i18n.global.t('views.urine.ph'),
    low: '< 4.6',
    normal: '4.6-8.0',
    high: '> 8.0',
    description: i18n.global.t('views.urine.phDescription'),
  },
  {
    index: i18n.global.t('views.urine.protein'),
    low: '-',
    normal: i18n.global.t('views.urine.negative'),
    high: i18n.global.t('views.urine.positive'),
    description: i18n.global.t('views.urine.proteinDescription'),
  },
  {
    index: i18n.global.t('views.urine.specificGravity'),
    low: '< 1.003',
    normal: '1.003-1.030',
    high: '> 1.030',
    description: i18n.global.t('views.urine.specificGravityDescription'),
  },
  {
    index: i18n.global.t('views.urine.vitaminC'),
    low: '-',
    normal: i18n.global.t('views.urine.negative'),
    high: i18n.global.t('views.urine.positive'),
    description: i18n.global.t('views.urine.vitaminCDescription'),
  },
])

//心电图
export const ecgIndicatorRanges = {
  hr: {
    normal: [60, 100],
  },
  pr: {
    normal: [120, 200],
  },
  qrs: {
    normal: [70, 110],
  },
  qt: {
    normal: [350, 440],
  },
  qtc: {
    normal: [350, 450],
  },
  pd: {
    normal: [80, 110],
  },
}
export const ecgIndicatorRanges2 = {
  [i18n.global.t('views.bp.indicators.heartRate')]: { normal: [60, 100] },
}

export const ecgReferenceData = ref([
  {
    index: i18n.global.t('views.ecg.indicators.hr'),
    low: '< 60',
    normal: '60-100',
    high: '> 100',
    description: i18n.global.t('views.ecg.description.hr'),
  },
  {
    index: i18n.global.t('views.ecg.indicators.pr'),
    low: '< 120',
    normal: '120-200',
    high: '> 200',
    description: i18n.global.t('views.ecg.description.pr'),
  },
  {
    index: i18n.global.t('views.ecg.indicators.qrs'),
    low: '< 70',
    normal: '70-110',
    high: '> 110',
    description: i18n.global.t('views.ecg.description.qrs'),
  },
  {
    index: i18n.global.t('views.ecg.indicators.qt'),
    low: '< 350',
    normal: '350-440',
    high: '> 440',
    description: i18n.global.t('views.ecg.description.qt'),
  },
  {
    index: i18n.global.t('views.ecg.indicators.qtc'),
    low: '< 350',
    normal: '350-450',
    high: '> 450',
    description: i18n.global.t('views.ecg.description.qtc'),
  },
  {
    index: i18n.global.t('views.ecg.indicators.pd'),
    low: '< 80',
    normal: '80-110',
    high: '> 110',
    description: i18n.global.t('views.ecg.description.pd'),
  },
])

// 视力
export const visionReferenceData = ref([
  {
    index: i18n.global.t('views.vision.indicators.vision'),
    low: '< 4.8',
    normal: '4.8-5.2',
    high: '> 5.2',
    description: i18n.global.t('views.vision.ranges.vision.description'),
  },
  {
    index: i18n.global.t('views.vision.indicators.sphere'),
    low: '< -0.5',
    normal: '-0.5~0.5',
    high: '> 0.5',
    description: i18n.global.t('views.vision.ranges.sphere.description'),
  },
  {
    index: i18n.global.t('views.vision.indicators.cylinder'),
    low: '< -0.5',
    normal: '-0.5~0.5',
    high: '> 0.5',
    description: i18n.global.t('views.vision.ranges.cylinder.description'),
  },
  {
    index: i18n.global.t('views.vision.indicators.axis'),
    low: '0°',
    normal: '0-180°',
    high: '> 180°',
    description: i18n.global.t('views.vision.ranges.axis.description'),
  },
])

export const visionIndicatorRanges = {
  [i18n.global.t('views.vision.indicators.vision')]: { normal: [4.8, 5.2] },
  [i18n.global.t('views.vision.chart.leftEye')]: { normal: [4.8, 5.2] },
  [i18n.global.t('views.vision.chart.rightEye')]: { normal: [4.8, 5.2] },
  [i18n.global.t('views.vision.indicators.sphere')]: { normal: [-0.5, 0.5] },
  [i18n.global.t('views.vision.indicators.cylinder')]: { normal: [-0.5, 0.5] },
  [i18n.global.t('views.vision.indicators.axis')]: { normal: [0, 180] },
}

export const rtcfIndicatorRanges = {
  [i18n.global.t('views.rtcf.referenceData.bmi.index')]: { normal: [18.5, 24.9] },
}

// 人体成分
export const rtcfReferenceData = ref([
  {
    index: i18n.global.t('views.rtcf.referenceData.bmi.index'),
    low: '< 18.5',
    normal: '18.5-24.9',
    high: '> 24.9',
    description: i18n.global.t('views.rtcf.referenceData.bmi.description'),
  },
  {
    index: i18n.global.t('views.rtcf.referenceData.bodyFatMale.index'),
    low: '< 10%',
    normal: '10%-20%',
    high: '> 20%',
    description: i18n.global.t(
      'views.rtcf.referenceData.bodyFatMale.description'
    ),
  },
  {
    index: i18n.global.t('views.rtcf.referenceData.bodyFatFemale.index'),
    low: '< 20%',
    normal: '20%-30%',
    high: '> 30%',
    description: i18n.global.t(
      'views.rtcf.referenceData.bodyFatFemale.description'
    ),
  },
  {
    index: i18n.global.t('views.rtcf.referenceData.visceralFat.index'),
    low: '< 1',
    normal: '1-9',
    high: '> 9',
    description: i18n.global.t(
      'views.rtcf.referenceData.visceralFat.description'
    ),
  },
])

// AD8
export const ad8IndicatorRanges = {
  [i18n.global.t('views.ad8.score')]: { normal: [0, 1] },
}

export const ad8ReferenceData = ref([
  {
    index: i18n.global.t('views.ad8.score'),
    low: '>= 2',
    normal: '0-1',
    high: '>= 2',
    description: '>= 2 分表示阳性（需关注），0-1 分表示阴性（正常）',
  },
])

export const mmseReferenceData = ref([
  {
    index: '文盲',
    low: '<=9 ',
    normal: '>= 17',
    high: '10-16',
    description: '≥17分为正常，10-16分为轻度异常，≤9分为中度及以上异常',
  },
  {
    index: '小学',
    low: '<=12 ',
    normal: '>= 20',
    high: '14-19',
    description: '≥20分为正常，14-19分为轻度异常，≤12分为中度及以上异常',
  },
  {
    index: '初中及以上',
    low: '<=17 ',
    normal: '>= 24',
    high: '17-23',
    description: '≥24分为正常，17-23分为轻度异常，≤17分为中度及以上异常',
  },
])

export const getIndicatorRange = (checkType) => {
  if (checkType === CHECK_TYPE.BF) {
    return bfIndicatorRanges
  } else if (checkType === CHECK_TYPE.BP) {
    return bpIndicatorRanges
  } else if (checkType === CHECK_TYPE.BG) {
    return bsIndicatorRanges
  } else if (checkType === CHECK_TYPE.CHO) {
    return choIndicatorRanges
  } else if (checkType === CHECK_TYPE.XHDB) {
    return hemoglobinIndicatorRanges
  } else if (checkType === CHECK_TYPE.BO) {
    return spo2IndicatorRanges
  } else if (checkType === CHECK_TYPE.AH) {
    return temperatureIndicatorRanges
  } else if (checkType === CHECK_TYPE.UA) {
    return uaIndicatorRanges
  } else if (checkType === CHECK_TYPE.WAIST) {
    return whrIndicatorRanges
  } else if (checkType === CHECK_TYPE.UE) {
    return urineIndicatorRanges
  } else if (checkType === CHECK_TYPE.VISION) {
    return visionIndicatorRanges
  } else if (checkType === CHECK_TYPE.ECG) {
    return ecgIndicatorRanges2
  } else if (checkType === CHECK_TYPE.RTCF) {
    return rtcfIndicatorRanges
  } else if (checkType === CHECK_TYPE.AD8_SCREENING) {
    return ad8IndicatorRanges
  }
  return null
}

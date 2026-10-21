export const checkupTypeRoutes = {
  BP: '/medical/bp', // 血压
  AH: '/medical/temperature', // 体温
  VISION: '/medical/vision', // 视力
  BF: '/medical/bf', // 血脂
  WAIST: '/medical/whr', // 腰围臀比
  UE: '/medical/urine', // 尿常规
  BO: '/medical/spo2', // 血氧
  BG: '/medical/bs', // 血糖
  RTCF: '/medical/rtcf', //人体成分
  UA: '/medical/ua', //尿酸
  ECG: '/medical/ecg', //心电图
  CHO: '/medical/cho', //胆固醇
  XHDB: '/medical/hemoglobin', //血红蛋白
  SCL90: '/medical/scl90', //SCL90
  ZYTZBS: '/medical/tcm', //中医体质辨识
  DIAGNOSIS: '/medical/diagnosis', //AI 望颜观舌
  AD8_SCREENING: '/medical/ad8', //AD8初筛
  MMSE_SCREENING: '/medical/mmse', //MMSE复筛
  LUNG: '/medical/lung', //肺功能
  STRESS_FATIGUE: '/medical/stressFatigue', //心理评估
  ALCOHOL: '/medical/alcohol', // 酒精检测
  PRE_SHIFT: '/medical/preShift', // 岗前检测
  // 后续可以继续添加其他设备类型的路由
}

export const getCheckupDetailPath = (checkType, id) => {
  const basePath = checkupTypeRoutes[checkType]
  if (!basePath) {
    return null
  }
  return `${basePath}/${id}`
}

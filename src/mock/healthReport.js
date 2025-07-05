/**
 * 健康报告Mock数据
 * 基于数据库表结构生成
 */

// 用户档案数据 - 基于 t_archive 表
export const mockArchiveData = {
  id: 1,
  address: '北京市朝阳区健康路123号',
  birthday: '1989-01-01',
  gender: 1,
  id_card: '110101198901011234',
  macdz: 'DEV001',
  name: '张三',
  dept_id: 1,
  user_id: 1,
  self_phone: '13800138000',
  create_time: '2024-01-01 10:00:00',
  update_time: '2024-12-01 10:00:00'
}

// 基础档案数据 - 基于 t_archive_basic 表
export const mockArchiveBasicData = {
  id: 1,
  archive_id: 1,
  address: '北京市朝阳区健康路123号',
  group_name: '普通人群',
  blood_type: 'A',
  rh_type: '阳性',
  height: '175',
  weight: '70',
  waist: '85',
  job: '工程师',
  education: '本科',
  disease_types: ['高血压', '糖尿病'],
  habits: ['运动', '戒烟'],
  health_needs: ['血压监测', '血糖控制'],
  tags: ['亚健康', '工作压力大'],
  create_time: '2024-01-01 10:00:00',
  update_time: '2024-12-01 10:00:00'
}

// 体检记录主表数据 - 基于 t_medical_checkups 表
export const mockCheckupData = {
  checkup_id: 1,
  content: '全面健康体检',
  check_type: 'BP',
  device_type: '血压计',
  device_id: 'DEV001',
  is_valid: 0,
  archive_id: 1,
  dept_id: 1,
  user_id: 1,
  checkup_date: '2024-12-01 09:00:00',
  checkup_day: '2024-12-01',
  create_time: '2024-12-01 09:00:00'
}

// 血压数据 - 基于 t_bp 表
export const mockBloodPressureData = {
  record_id: 1,
  checkup_id: 1,
  archive_id: 1,
  systolic_pressure: 120,
  diastolic_pressure: 80,
  heart_rate: 72,
  ai_suggestion: '血压水平正常，建议保持健康的生活方式，定期监测血压。',
  ai_suggestion_time: '2024-12-01 09:05:00',
  dept_id: 1,
  user_id: 1,
  reserved_1: '',
  reserved_2: '',
  measured_at: '2024-12-01 09:00:00',
  create_time: '2024-12-01 09:00:00'
}

// 血脂数据 - 基于 t_bf 表
export const mockBloodFatData = {
  record_id: 2,
  checkup_id: 2,
  archive_id: 1,
  cholesterol: 5.2,
  hdl: 1.2,
  ldl: 3.1,
  trig: 1.8,
  ai_suggestion: '总胆固醇和低密度脂蛋白偏高，建议控制饮食，增加运动，必要时咨询医生。',
  ai_suggestion_time: '2024-12-01 09:10:00',
  dept_id: 1,
  user_id: 1,
  reserved_1: '',
  reserved_2: '',
  measured_at: '2024-12-01 09:05:00',
  create_time: '2024-12-01 09:05:00'
}

// 血糖数据 - 基于 t_bs 表
export const mockBloodSugarData = {
  record_id: 3,
  checkup_id: 3,
  archive_id: 1,
  bs: 5.6,
  ai_suggestion: '血糖水平正常，建议保持均衡饮食，适量运动。',
  ai_suggestion_time: '2024-12-01 09:15:00',
  dept_id: 1,
  user_id: 1,
  reserved_1: '',
  reserved_2: '',
  measured_at: '2024-12-01 09:10:00',
  create_time: '2024-12-01 09:10:00'
}

// 人体成分数据 - 基于 t_rtcf 表
export const mockBodyCompositionData = {
  record_id: 4,
  checkup_id: 4,
  archive_id: 1,
  height: 175.0,
  bmi: 22.9,
  bmr: 1650.0,
  body_fat: 18.5,
  bodyfat_left_arm: 15.2,
  bodyfat_left_leg: 18.8,
  bodyfat_right_arm: 15.5,
  bodyfat_right_leg: 19.1,
  bodyfat_trunk: 20.3,
  bone: 2.8,
  lbm: 57.0,
  muscle: 45.2,
  muscleRate: 64.6,
  protein: 12.5,
  subfat: 15.8,
  visfat: 8,
  water: 55.2,
  weight: 70.0,
  sinew: 45.2,
  sinew_left_arm: 3.2,
  sinew_left_leg: 8.5,
  sinew_right_arm: 3.3,
  sinew_right_leg: 8.7,
  sinew_trunk: 21.5,
  score: 85.0,
  ai_suggestion: '身体成分分析显示健康状况良好，建议保持当前的运动和饮食习惯。',
  ai_suggestion_time: '2024-12-01 09:20:00',
  dept_id: 1,
  user_id: 1,
  reserved_1: '',
  reserved_2: '',
  measured_at: '2024-12-01',
  create_time: '2024-12-01 09:15:00'
}

// 尿常规数据 - 基于 t_ue 表
export const mockUrineTestData = {
  record_id: 5,
  checkup_id: 5,
  archive_id: 1,
  bil: '阴性(-)',
  bld: '阴性(-)',
  glu: '阴性(-)',
  ket: '阴性(-)',
  leu: '阴性(-)',
  nit: '阴性(-)',
  ph: '6.5',
  pro: '阴性(-)',
  sg: '1.020',
  uro: '3.2',
  vc: '阴性(-)',
  ai_suggestion: '尿常规检查结果正常，建议多饮水，保持良好卫生习惯。',
  ai_suggestion_time: '2024-12-01 09:25:00',
  dept_id: 1,
  user_id: 1,
  reserved_1: '',
  reserved_2: '',
  measured_at: '2024-12-01 09:20:00',
  create_time: '2024-12-01 09:20:00'
}

// 心电图数据 - 基于 t_ecg 表
export const mockECGData = {
  record_id: 6,
  checkup_id: 6,
  archive_id: 1,
  HR: 72,
  PR: 160,
  QRS: 80,
  QT: 400,
  QTc: 420,
  Pd: 80,
  RV5: 25,
  RV6: 20,
  SV1: 15,
  SV2: 20,
  PAxis: 60,
  QRSAxis: 30,
  TAxis: 45,
  RESULT: '窦性心律，正常心电图',
  filePath: '/uploads/ecg/20241201_001.pdf',
  ai_suggestion: '心电图检查正常，心率规律，无异常波形。',
  ai_suggestion_time: '2024-12-01 09:30:00',
  dept_id: 1,
  user_id: 1,
  reserved_1: '',
  reserved_2: '',
  measured_at: '2024-12-01 09:25:00',
  create_time: '2024-12-01 09:25:00'
}

// 血氧数据 - 基于 t_bo 表
export const mockBloodOxygenData = {
  record_id: 7,
  checkup_id: 7,
  archive_id: 1,
  blood_oxygen_saturation: 98,
  heart_rate: 72,
  ai_suggestion: '血氧饱和度正常，心肺功能良好。',
  ai_suggestion_time: '2024-12-01 09:35:00',
  dept_id: 1,
  user_id: 1,
  reserved_1: '',
  reserved_2: '',
  measured_at: '2024-12-01 09:30:00',
  create_time: '2024-12-01 09:30:00'
}

// 体温数据 - 基于 t_temperature 表
export const mockTemperatureData = {
  record_id: 8,
  checkup_id: 8,
  archive_id: 1,
  temperature: 36.5,
  ai_suggestion: '体温正常，无发热症状。',
  ai_suggestion_time: '2024-12-01 09:40:00',
  dept_id: 1,
  user_id: 1,
  reserved_1: '',
  reserved_2: '',
  measured_at: '2024-12-01 09:35:00',
  create_time: '2024-12-01 09:35:00'
}

// 视力数据 - 基于 t_vision 表
export const mockVisionData = {
  record_id: 9,
  checkup_id: 9,
  archive_id: 1,
  eleft: '5.0',
  eright: '5.0',
  qjs_left: '-0.50',
  qjs_right: '-0.25',
  zda_left: '180',
  zda_right: '175',
  zjc_left: '-0.25',
  zjc_right: '-0.25',
  ai_suggestion: '视力正常，轻微近视，建议注意用眼卫生。',
  ai_suggestion_time: '2024-12-01 09:45:00',
  dept_id: 1,
  user_id: 1,
  reserved_1: '',
  reserved_2: '',
  measured_at: '2024-12-01 09:40:00',
  create_time: '2024-12-01 09:40:00'
}

// 腰臀比数据 - 基于 t_waist_hip_rate 表
export const mockWaistHipData = {
  record_id: 10,
  checkup_id: 10,
  archive_id: 1,
  waist_line: '85',
  hip_line: '95',
  ratio: '0.89',
  ai_suggestion: '腰臀比正常，体型良好。',
  ai_suggestion_time: '2024-12-01 09:50:00',
  dept_id: 1,
  user_id: 1,
  reserved_1: '',
  reserved_2: '',
  measured_at: '2024-12-01 09:45:00',
  create_time: '2024-12-01 09:45:00'
}

// 血红蛋白数据 - 基于 t_hemoglobin 表
export const mockHemoglobinData = {
  record_id: 11,
  checkup_id: 11,
  archive_id: 1,
  hb: 145.0,
  hct: 42.5,
  ai_suggestion: '血红蛋白和红细胞比容正常，无贫血症状。',
  ai_suggestion_time: '2024-12-01 09:55:00',
  dept_id: 1,
  user_id: 1,
  reserved_1: '',
  reserved_2: '',
  measured_at: '2024-12-01 09:50:00',
  create_time: '2024-12-01 09:50:00'
}

// 尿酸数据 - 基于 t_ua 表
export const mockUricAcidData = {
  record_id: 12,
  checkup_id: 12,
  archive_id: 1,
  ua: 350.0,
  ai_suggestion: '尿酸水平正常，建议保持低嘌呤饮食。',
  ai_suggestion_time: '2024-12-01 10:00:00',
  dept_id: 1,
  user_id: 1,
  reserved_1: '',
  reserved_2: '',
  measured_at: '2024-12-01 09:55:00',
  create_time: '2024-12-01 09:55:00'
}

// 胆固醇数据 - 基于 t_cholesterol 表
export const mockCholesterolData = {
  record_id: 13,
  checkup_id: 13,
  archive_id: 1,
  cholesterol: 5.2,
  ai_suggestion: '胆固醇水平偏高，建议控制饮食，增加运动。',
  ai_suggestion_time: '2024-12-01 10:05:00',
  dept_id: 1,
  user_id: 1,
  reserved_1: '',
  reserved_2: '',
  measured_at: '2024-12-01 10:00:00',
  create_time: '2024-12-01 10:00:00'
}

// SCL90心理测试数据 - 基于 t_scl90 表
export const mockSCL90Data = {
  record_id: 14,
  checkup_id: 14,
  archive_id: 1,
  total_score: 120,
  total_avg: 1.33,
  positive_count: 15,
  positive_avg: 2.1,
  negative_count: 75,
  result: '心理健康状况良好',
  somatization_original_score: 12.5,
  somatization_factor_score: 1.25,
  obsessive_compulsive_original_score: 14.2,
  obsessive_compulsive_factor_score: 1.42,
  interpersonal_sensitivity_original_score: 11.8,
  interpersonal_sensitivity_factor_score: 1.18,
  depression_original_score: 13.5,
  depression_factor_score: 1.35,
  anxiety_original_score: 10.2,
  anxiety_factor_score: 1.02,
  phobic_anxiety_original_score: 8.5,
  phobic_anxiety_factor_score: 0.85,
  paranoid_ideation_original_score: 9.8,
  paranoid_ideation_factor_score: 0.98,
  psychoticism_original_score: 7.2,
  psychoticism_factor_score: 0.72,
  hostility_original_score: 8.9,
  hostility_factor_score: 0.89,
  other_original_score: 11.4,
  other_factor_score: 1.14,
  ai_suggestion: '心理健康状况良好，建议保持积极心态，适当放松。',
  ai_suggestion_time: '2024-12-01 10:10:00',
  dept_id: 1,
  user_id: 1,
  reserved_1: '',
  reserved_2: '',
  measured_at: '2024-12-01 10:05:00',
  create_time: '2024-12-01 10:05:00'
}

// 中医体质辨识数据 - 基于 t_tcm_ci 表
export const mockTCMData = {
  record_id: 15,
  checkup_id: 15,
  archive_id: 1,
  result: '平和质',
  score: 85.0,
  ai_suggestion: '中医体质辨识为平和质，体质良好，建议保持当前生活方式。',
  ai_suggestion_time: '2024-12-01 10:15:00',
  dept_id: 1,
  user_id: 1,
  reserved_1: '',
  reserved_2: '',
  measured_at: '2024-12-01 10:10:00',
  create_time: '2024-12-01 10:10:00'
}

// AI望颜观舌数据 - 基于 t_media_diagnosis 表
export const mockAIDiagnosisData = {
  record_id: 16,
  checkup_id: 16,
  archive_id: 1,
  symptom_survey: {
    fatigue: '轻度',
    appetite: '正常',
    sleep: '良好',
    mood: '稳定'
  },
  tongue_img_url: '/uploads/tongue/20241201_001.jpg',
  face_img_url: '/uploads/face/20241201_001.jpg',
  ai_analysis: '面色红润，舌质淡红，苔薄白，脉象平和。',
  ai_suggestion: 'AI分析显示身体状况良好，建议保持规律作息，适量运动。',
  ai_suggestion_time: '2024-12-01 10:20:00',
  dept_id: 1,
  user_id: 1,
  reserved_1: '',
  reserved_2: '',
  measured_at: '2024-12-01 10:15:00',
  create_time: '2024-12-01 10:15:00'
}

// 完整的报告数据
export const mockCompleteReportData = {
  archive: mockArchiveData,
  archiveBasic: mockArchiveBasicData,
  checkups: [
    { ...mockCheckupData, check_type: 'BP' },
    { ...mockCheckupData, checkup_id: 2, check_type: 'BF' },
    { ...mockCheckupData, checkup_id: 3, check_type: 'BG' },
    { ...mockCheckupData, checkup_id: 4, check_type: 'RTCF' },
    { ...mockCheckupData, checkup_id: 5, check_type: 'UE' },
    { ...mockCheckupData, checkup_id: 6, check_type: 'ECG' },
    { ...mockCheckupData, checkup_id: 7, check_type: 'BO' },
    { ...mockCheckupData, checkup_id: 8, check_type: 'AH' },
    { ...mockCheckupData, checkup_id: 9, check_type: 'VISION' },
    { ...mockCheckupData, checkup_id: 10, check_type: 'WAIST' },
    { ...mockCheckupData, checkup_id: 11, check_type: 'XHDB' },
    { ...mockCheckupData, checkup_id: 12, check_type: 'UA' },
    { ...mockCheckupData, checkup_id: 13, check_type: 'CHO' },
    { ...mockCheckupData, checkup_id: 14, check_type: 'SCL90' },
    { ...mockCheckupData, checkup_id: 15, check_type: 'ZYTZBS' },
    { ...mockCheckupData, checkup_id: 16, check_type: 'DIAGNOSIS' }
  ],
  bloodPressure: mockBloodPressureData,
  bloodFat: mockBloodFatData,
  bloodSugar: mockBloodSugarData,
  bodyComposition: mockBodyCompositionData,
  urineTest: mockUrineTestData,
  ecg: mockECGData,
  bloodOxygen: mockBloodOxygenData,
  temperature: mockTemperatureData,
  vision: mockVisionData,
  waistHip: mockWaistHipData,
  hemoglobin: mockHemoglobinData,
  uricAcid: mockUricAcidData,
  cholesterol: mockCholesterolData,
  scl90: mockSCL90Data,
  tcm: mockTCMData,
  aiDiagnosis: mockAIDiagnosisData
} 
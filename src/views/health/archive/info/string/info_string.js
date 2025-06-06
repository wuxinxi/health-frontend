import i18n from '@/language'

/**
 *
 * @returns 职业列表
 */
export function jobList() {
  return [
    {
      value: '1',
      label: i18n.global.t('user.jobs.government'),
    },
    {
      value: '2',
      label: i18n.global.t('user.jobs.stateEnterprise'),
    },
    {
      value: '3',
      label: i18n.global.t('user.jobs.privateEnterprise'),
    },
    {
      value: '4',
      label: i18n.global.t('user.jobs.military'),
    },
    {
      value: i18n.global.t('user.jobs.medical'),
    },
    {
      value: i18n.global.t('user.jobs.freelancer'),
    },
  ]
}

/**
 *
 * @returns 教育列表
 */
export function eduList() {
  return [
    {
      value: '1',
      label: i18n.global.t('user.edu.postgraduate'),
    },
    {
      value: '2',
      label: i18n.global.t('user.edu.bachelor'),
    },
    {
      value: '3',
      label: i18n.global.t('user.edu.college'),
    },
    {
      value: '4',
      label: i18n.global.t('user.edu.vocational'),
    },
    {
      value: '5',
      label: i18n.global.t('user.edu.highSchool'),
    },
    {
      value: '6',
      label: i18n.global.t('common.notQuiteClear'),
    },
  ]
}

/**
 *
 * @returns 疾病类型类别
 */
export function diseaseTypeList() {
  return [
    {
      value: '1',
      label: i18n.global.t('user.diseaseType.hypertension'),
    },
    {
      value: '2',
      label: i18n.global.t('user.diseaseType.hyperglycemia'),
    },
    {
      value: '3',
      label: i18n.global.t('user.diseaseType.hyperlipidemia'),
    },
    {
      value: '4',
      label: i18n.global.t('user.diseaseType.stroke'),
    },
    {
      value: '5',
      label: i18n.global.t('user.diseaseType.coronaryHeartDisease'),
    },
    {
      value: '6',
      label: i18n.global.t('user.diseaseType.obesity'),
    },
    {
      value: '7',
      label: i18n.global.t('user.diseaseType.constipationDiarrhea'),
    },
    {
      value: '8',
      label: i18n.global.t('user.diseaseType.nodulesCysts'),
    },
    {
      value: '9',
      label: i18n.global.t('user.diseaseType.coronaryIntervention'),
    },
    {
      value: '10',
      label: i18n.global.t('user.diseaseType.coronaryArteryBypass'),
    },
    {
      value: '10',
      label: i18n.global.t('user.diseaseType.tumor'),
    },
    {
      value: '11',
      label: i18n.global.t('common.other'),
    },
  ]
}

/**
 *
 * @returns 生活习惯列表
 */
export function livingHabitList() {
  return [
    {
      value: '1',
      label: i18n.global.t('user.livingHabits.coffee'),
    },
    {
      value: '2',
      label: i18n.global.t('user.livingHabits.smoking'),
    },
    {
      value: '3',
      label: i18n.global.t('user.livingHabits.alcohol'),
    },
    {
      value: '4',
      label: i18n.global.t('user.livingHabits.stayingUp'),
    },
    {
      value: '5',
      label: i18n.global.t('user.livingHabits.deskBound'),
    },
    {
      value: '6',
      label: i18n.global.t('user.livingHabits.phoneAddict'),
    },
    {
      value: '7',
      label: i18n.global.t('user.livingHabits.computerAddict'),
    },
  ]
}

/**
 *
 * @returns 健康需求列表
 */
export function healthNeedList() {
  return [
    {
      value: '1',
      label: i18n.global.t('user.healthNeeds.exerciseGuidance'),
    },
    {
      value: '2',
      label: i18n.global.t('user.healthNeeds.subhealthRegulation'),
    },
    {
      value: '3',
      label: i18n.global.t('user.healthNeeds.chronicDiseaseRegulation'),
    },
    {
      value: '4',
      label: i18n.global.t('user.healthNeeds.rehabilitation'),
    },
    {
      value: '5',
      label: i18n.global.t('user.healthNeeds.dietNutritionGuidance'),
    },
    {
      value: '6',
      label: i18n.global.t('user.healthNeeds.culturalActivities'),
    },
    {
      value: '7',
      label: i18n.global.t('user.healthNeeds.healthGuidance'),
    },
  ]
}

/**
 * 
 * @returns 疾病需求列表
 */
export function diseaseNeedsList() {
  return [
    {
      value: '1',
      label: i18n.global.t('user.diseaseNeeds.homeIntravenousInfusion'),
    },
    {
      value: '2',
      label: i18n.global.t('user.diseaseNeeds.homeFirstAid'),
    },
    {
      value: '3',
      label: i18n.global.t('user.diseaseNeeds.medicationGuidance'),
    },
    {
      value: '4',
      label: i18n.global.t('user.diseaseNeeds.healthIndicatorMonitoring'),
    },
    {
      value: '5',
      label: i18n.global.t('user.diseaseNeeds.acupunctureMassage'),
    },
    {
      value: '6',
      label: i18n.global.t('user.diseaseNeeds.chineseMedicineUsage'),
    },
    {
      value: '7',
      label: i18n.global.t('user.diseaseNeeds.ethnicMedicine'),
    },
    {
      value: '8',
      label: i18n.global.t('user.diseaseNeeds.medicalAccompaniment'),
    },
  ]
}

/**
 * 
 * @returns 人群分类列表
 */
export function populationClassificationList() {
  return [
    {
      value: '1',
      label: i18n.global.t('user.populationClassification.generalPopulation'),
    },
    {
      value: '2',
      label: i18n.global.t( 'user.populationClassification.subHealthyPopulation'),
    },
    {
      value: '3',
      label: i18n.global.t('user.populationClassification.patientPopulation'),
    },
    {
      value: '4',
      label: i18n.global.t('user.populationClassification.chronicPatientGroup'),
    },
  ]
}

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
      value: '5',
      label: i18n.global.t('user.jobs.medical'),
    },
    {
      value: '6',
      label: i18n.global.t('user.jobs.freelancer'),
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
      label: i18n.global.t('user.edu.middleSchool'),
    },
    {
      value: '7',
      label: i18n.global.t('user.edu.primaryEducation'),
    },
    {
      value: '8',
      label: i18n.global.t('common.notQuiteClear'),
    },
  ]
}

export function tagList() {
  return [
    {
      value: '1',
      label: i18n.global.t('health.hypertension'),
    },
    {
      value: '2',
      label: i18n.global.t('health.hyperlipidemia'),
    },
    {
      value: '3',
      label: i18n.global.t('health.hyperglycemia'),
    },
    {
      value: '4',
      label: i18n.global.t('user.tags.difficultyInSpeech'),
    },
    {
      value: '5',
      label: i18n.global.t('user.tags.lieInBed'),
    },
    {
      value: '6',
      label: i18n.global.t('user.tags.hemiplegia'),
    },
    {
      value: '7',
      label: i18n.global.t('user.geneticHistory.mentalIllness'),
    },
    {
      value: '8',
      label: i18n.global.t('user.tags.haveDifficultyGettingAbout'),
    },
    {
      value: '9',
      label: i18n.global.t('user.tags.highUricAcid'),
    }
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
      value: '11',
      label: i18n.global.t('user.diseaseType.tumor'),
    },
    {
      value: '12',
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
      label: i18n.global.t(
        'user.populationClassification.subHealthyPopulation'
      ),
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

/**
 *
 * @returns 症状列表
 */
export function symptomsList() {
  return [
    { value: '1', label: i18n.global.t('user.symptoms.insomnia') },
    { value: '2', label: i18n.global.t('user.symptoms.fatigue') },
    { value: '3', label: i18n.global.t('user.symptoms.polyuria') },
    { value: '4', label: i18n.global.t('user.symptoms.weightLoss') },
    { value: '5', label: i18n.global.t('user.symptoms.coldLimbs') },
    { value: '6', label: i18n.global.t('user.symptoms.numbLimbs') },
    { value: '7', label: i18n.global.t('user.symptoms.skinItching') },
    { value: '8', label: i18n.global.t('user.symptoms.snoring') },
    { value: '9', label: i18n.global.t('user.symptoms.constipation') },
    { value: '10', label: i18n.global.t('user.symptoms.looseStool') },
    { value: '11', label: i18n.global.t('user.symptoms.palpitation') },
    { value: '12', label: i18n.global.t('user.symptoms.headacheDizziness') },
    { value: '13', label: i18n.global.t('user.symptoms.periarthritis') },
    { value: '14', label: i18n.global.t('user.symptoms.cervicalSpondylosis') },
    { value: '15', label: i18n.global.t('user.symptoms.jointSnap') },
    { value: '16', label: i18n.global.t('user.symptoms.osteogenesis') },
    { value: '17', label: i18n.global.t('user.symptoms.memoryDecline') },
    { value: '18', label: i18n.global.t('user.symptoms.blurredVision') },
    { value: '19', label: i18n.global.t('user.symptoms.pharyngitis') },
    {
      value: '20',
      label: i18n.global.t('user.symptoms.gynecologicalInflammation'),
    },
  ]
}
/**
 *
 * @returns 用药历史列表
 */

export function medicationHistoryList() {
  return [
    { value: '1', label: i18n.global.t('user.medicationHistory.none') },
    {
      value: '2',
      label: i18n.global.t('user.medicationHistory.antihypertensive'),
    },
    { value: '3', label: i18n.global.t('user.medicationHistory.hypoglycemic') },
    {
      value: '4',
      label: i18n.global.t('user.medicationHistory.lipidLowering'),
    },
    {
      value: '5',
      label: i18n.global.t('user.medicationHistory.antiarrhythmic'),
    },
    {
      value: '6',
      label: i18n.global.t('user.medicationHistory.antidepressant'),
    },
    {
      value: '7',
      label: i18n.global.t('user.medicationHistory.contraceptive'),
    },
    { value: '8', label: i18n.global.t('user.medicationHistory.sedative') },
    { value: '9', label: i18n.global.t('user.medicationHistory.laxative') },
  ]
}

/**
 *
 * @returns 药物过敏列表
 */
export function drugAllergyList() {
  return [
    { value: '1', label: i18n.global.t('user.drugAllergy.none') },
    { value: '2', label: i18n.global.t('user.drugAllergy.penicillin') },
    { value: '3', label: i18n.global.t('user.drugAllergy.sulfonamide') },
    { value: '4', label: i18n.global.t('user.drugAllergy.streptomycin') },
    { value: '5', label: i18n.global.t('user.drugAllergy.cephalosporin') },
    { value: '6', label: i18n.global.t('user.drugAllergy.other') },
  ]
}

/**
 *
 * @returns 物品过敏列表
 */
export function itemAllergyList() {
  return [
    { value: '1', label: i18n.global.t('user.itemAllergy.none') },
    { value: '2', label: i18n.global.t('user.itemAllergy.egg') },
    { value: '3', label: i18n.global.t('user.itemAllergy.milk') },
    { value: '4', label: i18n.global.t('user.itemAllergy.seafood') },
    { value: '5', label: i18n.global.t('user.itemAllergy.pollen') },
    { value: '6', label: i18n.global.t('user.itemAllergy.dust') },
    { value: '7', label: i18n.global.t('user.itemAllergy.other') },
  ]
}

/**
 *
 * @returns 暴露史列表
 */
export function exposureList() {
  return [
    { value: '1', label: i18n.global.t('user.exposure.none') },
    { value: '2', label: i18n.global.t('user.exposure.chemical') },
    { value: '3', label: i18n.global.t('user.exposure.poison') },
    { value: '4', label: i18n.global.t('user.exposure.radiation') },
  ]
}

/**
 *
 * @returns 遗传史列表
 */
export function geneticHistoryList() {
  return [
    { value: '1', label: i18n.global.t('user.geneticHistory.none') },
    { value: '2', label: i18n.global.t('user.geneticHistory.hypertension') },
    { value: '3', label: i18n.global.t('user.geneticHistory.diabetes') },
    {
      value: '4',
      label: i18n.global.t('user.geneticHistory.cardioCerebrovascular'),
    },
    { value: '5', label: i18n.global.t('user.geneticHistory.osteoporosis') },
    { value: '6', label: i18n.global.t('user.geneticHistory.malignantTumor') },
    { value: '7', label: i18n.global.t('user.geneticHistory.mentalIllness') },
    { value: '8', label: i18n.global.t('user.geneticHistory.other') },
  ]
}

/**
 *
 * @returns 疾病历史列表
 */
export function diseasesList() {
  return [
    { value: '1', label: i18n.global.t('user.diseases.none') },
    { value: '2', label: i18n.global.t('user.diseases.hypertension') },
    { value: '3', label: i18n.global.t('user.diseases.diabetes') },
    { value: '4', label: i18n.global.t('user.diseases.coronaryHeartDisease') },
    {
      value: '5',
      label: i18n.global.t('user.diseases.chronicObstructivePulmonaryDisease'),
    },
    { value: '6', label: i18n.global.t('user.diseases.malignantTumor') },
    { value: '7', label: i18n.global.t('user.diseases.stroke') },
    { value: '8', label: i18n.global.t('user.diseases.severeMentalIllness') },
    { value: '9', label: i18n.global.t('user.diseases.tuberculosis') },
    { value: '10', label: i18n.global.t('user.diseases.fattyLiver') },
    { value: '11', label: i18n.global.t('user.diseases.congenitalDeformity') },
    { value: '12', label: i18n.global.t('user.diseases.osteoporosis') },
    { value: '13', label: i18n.global.t('user.diseases.hyperuricemia') },
    { value: '14', label: i18n.global.t('user.diseases.hyperlipidemia') },
    { value: '15', label: i18n.global.t('user.diseases.other') },
  ]
}

/**
 *
 * @returns 手术列表
 */
export function surgeriesList() {
  return [
    { value: '1', label: i18n.global.t('user.surgeries.none') },
    { value: '2', label: i18n.global.t('user.surgeries.heart') },
    { value: '3', label: i18n.global.t('user.surgeries.brain') },
    { value: '4', label: i18n.global.t('user.surgeries.hepatobiliary') },
    { value: '5', label: i18n.global.t('user.surgeries.kidney') },
    { value: '6', label: i18n.global.t('user.surgeries.gastrointestinal') },
    { value: '7', label: i18n.global.t('user.surgeries.spine') },
    { value: '8', label: i18n.global.t('user.surgeries.eye') },
    { value: '9', label: i18n.global.t('user.surgeries.mouth') },
    { value: '10', label: i18n.global.t('user.surgeries.earNoseThroat') },
    { value: '11', label: i18n.global.t('user.surgeries.other') },
  ]
}

/**
 *
 * @returns 运动频率
 */
export function sportFrequencyList() {
  return [
    { value: '1', label: i18n.global.t('user.pse.sportFrequency.frequency1') },
    { value: '2', label: i18n.global.t('user.pse.sportFrequency.frequency2') },
    { value: '3', label: i18n.global.t('user.pse.sportFrequency.frequency3') },
  ]
}
/**
 *
 * @returns 运动时间
 */
export function sportTimePerSessionList() {
  return [
    { value: '1', label: i18n.global.t('user.pse.sportTimePerSession.time1') },
    { value: '2', label: i18n.global.t('user.pse.sportTimePerSession.time2') },
    { value: '3', label: i18n.global.t('user.pse.sportTimePerSession.time3') },
  ]
}

/**
 *
 * @returns 锻炼方式
 */
export function sportTypeList() {
  return [
    { value: '1', label: i18n.global.t('user.pse.sportType.type1') },
    { value: '2', label: i18n.global.t('user.pse.sportType.type2') },
    { value: '3', label: i18n.global.t('user.pse.sportType.type3') },
    { value: '4', label: i18n.global.t('user.pse.sportType.type4') },
    { value: '5', label: i18n.global.t('user.pse.sportType.type5') },
    { value: '6', label: i18n.global.t('user.pse.sportType.type6') },
    { value: '7', label: i18n.global.t('user.pse.sportType.type7') },
    { value: '8', label: i18n.global.t('user.pse.sportType.type8') },
  ]
}

/**
 * 频次列表
 */
export function timesList() {
  return [
    { value: '1', label: i18n.global.t('user.pse.times.nerver') },
    { value: '2', label: i18n.global.t('user.pse.times.sometimes') },
    { value: '3', label: i18n.global.t('user.pse.times.often') },
    { value: '4', label: i18n.global.t('user.pse.times.always') },
  ]
}

export function eatingHabitList() {
  return [
    { value: '1', label: i18n.global.t('user.eatingHabit.habit1') },
    { value: '2', label: i18n.global.t('user.eatingHabit.habit2') },
    { value: '3', label: i18n.global.t('user.eatingHabit.habit3') },
    { value: '4', label: i18n.global.t('user.eatingHabit.habit4') },
    { value: '5', label: i18n.global.t('user.eatingHabit.habit5') },
  ]
}

import { CHECK_TYPE } from '@/constants/check_type_constants'
import en from 'element-plus/es/locale/lang/en'
import cn from 'element-plus/es/locale/lang/zh-cn'
import { createI18n } from 'vue-i18n'
import en_US from './en_US.json'
import zh_CN from './zh_CN.json'

// 语言选项配置
export const languageOptions = [
  { label: "简体中文", value: "zh_CN" },
  { label: "English", value: "en_US" },
]

// 语言配置映射
export const languageConfig = {
  'zh_CN': {
    i18n: zh_CN,
    element: cn,
    label: "简体中文"
  },
  'en_US': {
    i18n: en_US,
    element: en,
    label: "English"
  }
}

// 获取当前语言
export const getCurrentLang = () => {
  return localStorage.getItem('lang') || 'zh_CN'
}

// 获取 Element Plus 语言包
export const getElementLang = (lang) => {
  return languageConfig[lang]?.element || languageConfig['zh_CN'].element
}

// 获取语言标签
export const getLanguageLabel = (lang) => {
  return languageConfig[lang]?.label || languageConfig['zh_CN'].label
}

const i18n = createI18n({
  legacy: false,
  globalInjection: true,
  locale: getCurrentLang(),
  fallbackLocale: 'zh_CN',
  messages: {
    zh_CN: languageConfig['zh_CN'].i18n,
    en_US: languageConfig['en_US'].i18n
  }
})

export function menusTitle(item) {
  if (i18n.global.te('menus.' + item)) {
    return i18n.global.t('menus.' + item);
  }
  return item;
}

export function getDictTranslation(item) {
  const label = i18n.global.t('dicts.' + item);
  // 如果没有翻译则使用默认
  if (label.substring(0, 6) === 'dicts.') {
    return item;
  }
  return label;
}

export function getString(name){
  if (i18n.global.te('menus.' + name)) {
    return i18n.global.t('menus.' + name);
  }
  // 这样才会触发fallbackLocale
  return i18n.global.t(name)
  if (i18n.global.te(name)){
    return i18n.global.t(name)
  }
  return menusTitle(name)
}

// 多字符串翻译函数
/** 示例
 * const [title, content, button] 
 *              = getStrings('common.title', 'common.content', 'common.button')} 
 */
export function getStrings(...names) {
  return names.map(name => {
    if (i18n.global.te(name)) {
      return i18n.global.t(name)
    }
    return menusTitle(name)
  })
}

// 字符串拼接
export function joinStrings(...names) {
  return names.map(name => {
    if (i18n.global.te(name)) {
      return i18n.global.t(name);
    }
    return menusTitle(name);
  }).join('');
}

export function symptomLabel(item) {
  if (item === null || item === undefined || item === '') {
    return i18n.global.t('user.medicationHistory.none')
  }
  const key = 'views.mediaDiagnosis.symptom.' + item;
  if (!i18n.global.te(key)) {
    return item
  }
  return i18n.global.t(key)
}

export function checkTypeLabel(item) {
  switch (item) {
    case CHECK_TYPE.BF:
      return i18n.global.t('route.bf')
    case CHECK_TYPE.BO:
      return i18n.global.t('route.spo')
    case CHECK_TYPE.BP:
      return i18n.global.t('route.bp')
    case CHECK_TYPE.AH:
      return i18n.global.t('route.temperature')
    case CHECK_TYPE.UE:
      return i18n.global.t('route.urine')
    case CHECK_TYPE.VISION:
      return i18n.global.t('route.vision')
    case CHECK_TYPE.WAIST:
      return i18n.global.t('route.whr')
    case CHECK_TYPE.RTCF:
      return i18n.global.t('route.rtcf')
    case CHECK_TYPE.XHDB:
      return i18n.global.t('route.hemoglobin')
    case CHECK_TYPE.BG:
      return i18n.global.t('route.bs')
    case CHECK_TYPE.UA:
      return i18n.global.t('route.ua')
    case CHECK_TYPE.CHO:
      return i18n.global.t('route.cho')
    case CHECK_TYPE.SCL90:
      return i18n.global.t('route.scl90')
    case CHECK_TYPE.ECG:
      return i18n.global.t('route.ecg')
    case CHECK_TYPE.ZYTZBS:
      return i18n.global.t('route.zytzbs')
    case CHECK_TYPE.DIAGNOSIS:
      return i18n.global.t('route.diagnosis')
    case CHECK_TYPE.AD8_SCREENING:
      return i18n.global.t('route.ad8')
    case CHECK_TYPE.MMSE_SCREENING:
      return i18n.global.t('route.mmse')
    case CHECK_TYPE.LUNG:
      return i18n.global.t('route.lung')
    case CHECK_TYPE.STRESS_FATIGUE:
      return i18n.global.t('route.stressFatigue')
    case CHECK_TYPE.PRE_SHIFT:
      return i18n.global.t('route.preShift')
    case CHECK_TYPE.ALCOHOL:
      return i18n.global.t('route.alcohol')
  }
  return item;
}

export default i18n

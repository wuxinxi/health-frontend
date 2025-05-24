import { createI18n } from 'vue-i18n'
import zh_CN from './zh_CN.json'
import en_US from './en_US.json'
import cn from 'element-plus/es/locale/lang/zh-cn'
import en from 'element-plus/es/locale/lang/en'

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
  return i18n.global.t('dicts.' + item);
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

export function deviceTypeTitle(item) {
  switch (item) {
    case 'BF':
      return i18n.global.t('route.bf')
    case 'BO':
      return i18n.global.t('route.spo')
    case 'BP':
      return i18n.global.t('route.bp')
    case 'AH':
      return i18n.global.t('route.temperature')
    case 'UE':
      return i18n.global.t('route.urine')
    case 'VISION':
      return i18n.global.t('route.vision')
    case 'WAIST':
      return i18n.global.t('route.whr')
    case 'RTCF':
      return i18n.global.t('route.rtcf')
    case 'XHDB':
      return i18n.global.t('route.hemoglobin')
    case 'BG':
      return i18n.global.t('route.bs')
    case 'UA':
      return i18n.global.t('route.ua')
    case 'CHO':
      return i18n.global.t('route.cho')
    case 'SCL90':
      return i18n.global.t('route.scl90')
    case 'ECG':
      return i18n.global.t('route.ecg')
    case 'ZYTZBS':
      return i18n.global.t('route.zytzbs')
  }
  return item;
}

export default i18n
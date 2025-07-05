import i18n from '@/language';

// 验证规则配置
export const validationRules = {
  'zh_CN': {
    idCard: {
      pattern: /^[1-9]\d{5}(18|19|20)\d{2}((0[1-9])|(1[0-2]))(([0-2][1-9])|10|20|30|31)\d{3}[0-9Xx]$/,
      message: i18n.global.t('views.required.idCardMessage')
    },
    phone: {
      pattern: /^1[3-9]\d{9}$/,
      message: i18n.global.t('views.required.phoneMessage')
    },
    name: {
      max: 20,
      message: i18n.global.t('views.required.nameMessage')
    }
  },
  'en_US': {
    idCard: {
      pattern: /^\d{3}-\d{2}-\d{4}$/,
      message: i18n.global.t('views.required.idCardMessage')
    },
    phone: {
      pattern: /^\(\d{3}\) \d{3}-\d{4}$/,
      message: i18n.global.t('views.required.phoneMessage')
    },
    name: {
      max: 50,
      message: i18n.global.t('views.required.nameMessage')
    }
  },
 
  
}

// 获取当前语言的验证规则
export function getValidationRules(locale) {
  return validationRules[locale] || {}
}

// 创建表单验证规则
export function createFormRules() {
  const currentRules = getValidationRules(i18n.global.locale.value)
  
  return {
    birthday: [
      { required: true, message: i18n.global.t('views.required.birthday'), trigger: "blur" }
    ],
    gender: [
      { required: true, message: i18n.global.t('views.required.gender'), trigger: "change" }
    ],
    idCard: [
      { required: true, message: i18n.global.t('views.required.idCard'), trigger: "blur" },
      ...(currentRules.idCard ? [{
        pattern: currentRules.idCard.pattern,
        message: currentRules.idCard.message,
        trigger: "blur"
      }] : [])
    ],
    name: [
      { required: true, message: i18n.global.t('views.required.name'), trigger: "blur" },
      ...(currentRules.name ? [{
        max: currentRules.name.max,
        message: currentRules.name.message,
        trigger: "blur"
      }] : [])
    ],
    phone: [
      { required: true, message: i18n.global.t('views.required.phone'), trigger: "blur" },
      ...(currentRules.phone ? [{
        pattern: currentRules.phone.pattern,
        message: currentRules.phone.message,
        trigger: "blur"
      }] : [])
    ],
  }
} 
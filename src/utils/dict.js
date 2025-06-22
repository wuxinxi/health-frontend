import useDictStore from '@/store/modules/dict'
import { getDicts } from '@/api/system/dict/data'
import i18n, { getDictTranslation } from '@/language'

/**
 * 获取字典数据
 */
export function useDict(...args) {
  const res = ref({});
  return (() => {
    args.forEach((dictType, index) => {
      res.value[dictType] = [];
      const dicts = useDictStore().getDict(dictType);
      if (dicts) {
        res.value[dictType] = dicts;
      } else {
        getDicts(dictType).then(resp => {
          res.value[dictType] = resp.data.map(p => ({ label: getDictTranslation(p.dictLabel), value: p.dictValue, elTagType: p.listClass, elTagClass: p.cssClass }))
          useDictStore().setDict(dictType, res.value[dictType]);
        })
      }
    })
    return toRefs(res.value);
  })()
}

export function booleanDicts() {
  return [
    { label: i18n.global.t('common.no'), value: 0 },
    { label: i18n.global.t('common.yes'), value: 1 }
  ]
}
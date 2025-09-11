import i18n from '@/language'
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

export const useModeStore = defineStore('mode', () => {
  const healthMode = ref(true) // true: 慢病管理, false: 系统管理
  const modeName = computed(() => healthMode.value ? i18n.global.t('menus.系统管理') : i18n.global.t('menus.慢病管理'))
  function toggleMode() {
    healthMode.value = !healthMode.value
  }
  return { healthMode, modeName, toggleMode }
})
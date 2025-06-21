import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useModeStore = defineStore('mode', () => {
  const healthMode = ref(true) // true: 慢病管理, false: 系统管理
  const modeName = computed(() => healthMode.value ? '系统管理' : '慢病管理')
  function toggleMode() {
    healthMode.value = !healthMode.value
  }
  return { healthMode, modeName, toggleMode }
})
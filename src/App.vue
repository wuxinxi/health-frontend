<template>
  <el-config-provider :locale="language">
    <router-view/>
    <AIFloatingWindow v-if="showAIFloatingWindow"/>
  </el-config-provider>
</template>

<script setup>
import useSettingsStore from '@/store/modules/settings'
import { handleThemeStyle } from '@/utils/theme'
import { getCurrentLang, getElementLang } from '@/language'
import AIFloatingWindow from '@/components/AIFloatingWindow.vue'

const { proxy } = getCurrentInstance()
const showAIFloatingWindow = ref(false)

const language = ref(getElementLang(getCurrentLang()))

onMounted(() => {
  nextTick(() => {
    handleThemeStyle(useSettingsStore().theme)
  })

  setTimeout(() => {
    showAIFloatingWindow.value = proxy.$route.meta.showAIFloatingWindow === undefined
  }, 1000)
})
</script>

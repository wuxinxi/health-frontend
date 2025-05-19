<template>
  <el-config-provider :locale="language">
    <router-view/>
    <AIFloatingWindow v-if="$route.meta.showAIFloatingWindow===undefined"/>
  </el-config-provider>
</template>

<script setup>
import useSettingsStore from '@/store/modules/settings'
import { handleThemeStyle } from '@/utils/theme'
import { getCurrentLang, getElementLang } from '@/language'
import AIFloatingWindow from '@/components/AIFloatingWindow.vue'

const language = ref(getElementLang(getCurrentLang()))

onMounted(() => {
  nextTick(() => {
    handleThemeStyle(useSettingsStore().theme)
  })
})
</script>

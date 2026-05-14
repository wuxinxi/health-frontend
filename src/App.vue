<template>
  <el-config-provider :locale="language">
    <router-view/>
    <AIFloatingWindow v-if="showAIFloatingWindow && hasAiChatPermission"/>
  </el-config-provider>
</template>

<script setup>
import useSettingsStore from '@/store/modules/settings'
import { handleThemeStyle } from '@/utils/theme'
import { getCurrentLang, getElementLang } from '@/language'
import AIFloatingWindow from '@/components/AIFloatingWindow.vue'
import auth from '@/plugins/auth'

const route = useRoute()
const routeRendered = ref(false)
const allowAIFloatingWindow = computed(() => route.meta.showAIFloatingWindow !== false)
const showAIFloatingWindow = computed(() => allowAIFloatingWindow.value && routeRendered.value)
const hasAiChatPermission = computed(() => auth.hasPermi('system:ai:chat'))

const language = ref(getElementLang(getCurrentLang()))

watch(() => route.fullPath, () => {
  routeRendered.value = false
}, { immediate: true })

function handleRouteRendered(event) {
  if (event.detail?.fullPath === route.fullPath) {
    routeRendered.value = true
  }
}

onMounted(() => {
  window.addEventListener('app-main-route-rendered', handleRouteRendered)
  nextTick(() => {
    handleThemeStyle(useSettingsStore().theme)
  })
})

onBeforeUnmount(() => {
  window.removeEventListener('app-main-route-rendered', handleRouteRendered)
})
</script>

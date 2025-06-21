<template>
    <di class="app-switch">
        <el-button size="small" :icon="Switch" @click="toggleMode">{{ modeName }}</el-button>
    </di>
</template>

<script setup>
import { Switch } from '@element-plus/icons-vue';
import { useModeStore } from '@/store/modules/mode'

const modeStore = useModeStore()
function toggleMode() {
    modeStore.toggleMode()
}

const modeName = computed(() => modeStore.modeName );

</script>

<style lang='scss' scoped>
.app-switch {
    line-height: 45px;
}
</style>
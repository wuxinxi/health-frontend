<template>
    <div class="app-switch">
        <el-button size="small" :icon="Switch" @click="toggleMode">{{ modeName }}</el-button>
    </div>
</template>

<script setup>
import { useModeStore } from '@/store/modules/mode';
import { Switch } from '@element-plus/icons-vue';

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
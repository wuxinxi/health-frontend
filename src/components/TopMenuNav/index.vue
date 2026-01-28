<template>
  <div class="app-switch-container">
    <div class="mode-pill" @click="toggleMode">
      <div class="mode-icon-wrapper">
        <svg-icon icon-class="switch" class="switch-icon" />
      </div>
      <span class="mode-text">{{ modeName }}</span>
      <div class="pulse-indicator"></div>
    </div>
  </div>
</template>

<script setup>
import { useModeStore } from '@/store/modules/mode';
import { computed } from 'vue';

const modeStore = useModeStore()
function toggleMode() {
  modeStore.toggleMode()
}

const modeName = computed(() => modeStore.modeName);
</script>

<style lang='scss' scoped>
.app-switch-container {
  display: flex;
  align-items: center;
  height: 50px; /* Aligns with original navbar height */
}

.mode-pill {
  display: flex;
  align-items: center;
  background: rgba(64, 158, 255, 0.08);
  border: 1px solid rgba(64, 158, 255, 0.15);
  padding: 3px 12px 3px 5px;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.35s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;

  &:hover {
    background: rgba(64, 158, 255, 0.12);
    border-color: rgba(64, 158, 255, 0.3);
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(64, 158, 255, 0.15);

    .switch-icon {
      transform: rotate(180deg);
    }

    .mode-text {
      color: #409eff;
    }
  }

  &:active {
    transform: translateY(0);
    background: rgba(64, 158, 255, 0.18);
  }

  .mode-icon-wrapper {
    width: 22px;
    height: 22px;
    background: #fff;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.08);
    margin-right: 8px;
    transition: all 0.3s;
  }

  .switch-icon {
    font-size: 12px;
    color: #409eff;
    transition: transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  .mode-text {
    font-size: 13px;
    font-weight: 600;
    color: #606266;
    transition: color 0.3s;
    user-select: none;
    margin-right: 4px;
  }

  .pulse-indicator {
    width: 5px;
    height: 5px;
    background: #409eff;
    border-radius: 50%;
    box-shadow: 0 0 0 rgba(64, 158, 255, 0.4);
    animation: pulse 2s infinite;
  }
}

@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(64, 158, 255, 0.7);
  }
  70% {
    box-shadow: 0 0 0 8px rgba(64, 158, 255, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(64, 158, 255, 0);
  }
}
</style>
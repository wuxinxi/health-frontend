<template>
  <div class="rppg-card state-card">
    <div class="card-header">STATE INDEX</div>
    <div class="card-title">生理参考 · 视觉观察</div>
    
    <div class="index-box">
      <div class="index-row">
        <span class="index-label">压力表现 · rPPG 生理参考</span>
        <div class="index-val">
          <span class="num">{{ displayNumber(pressure.value) }}</span>
          <span class="level">{{ pressure.level }}</span>
        </div>
      </div>
      <el-progress :percentage="progressValue(pressure.value)" :show-text="false" color="#0088A8" :stroke-width="8" />
    </div>

    <div class="index-box">
      <div class="index-row">
        <span class="index-label">疲劳表现 · rPPG 生理参考</span>
        <div class="index-val">
          <span class="num">{{ displayNumber(fatigue.value) }}</span>
          <span class="level">{{ fatigue.level }}</span>
        </div>
      </div>
      <el-progress :percentage="progressValue(fatigue.value)" :show-text="false" color="#0088A8" :stroke-width="8" />
    </div>
    
    <div class="feature-list">
      <div class="feature-item" v-for="(feat, index) in features" :key="index">
        <span class="feat-name">{{ feat.label }}</span>
        <div class="feat-bar">
           <el-progress :percentage="progressValue(feat.value)" :show-text="false" color="#0088A8" :stroke-width="4" />
        </div>
        <span class="feat-val">{{ displayNumber(feat.value) }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  pressure: {
    type: Object,
    default: () => ({ value: null, level: '' })
  },
  fatigue: {
    type: Object,
    default: () => ({ value: null, level: '' })
  },
  features: {
    type: Array,
    default: () => []
  }
})

const progressValue = (value) => {
  if (value === null || value === undefined || value === '') return 0
  const number = Number(value)
  return Number.isFinite(number) ? Math.max(0, Math.min(100, number)) : 0
}

const displayNumber = (value) => {
  if (value === null || value === undefined || value === '') return '—'
  const number = Number(value)
  return Number.isFinite(number) ? number.toFixed(1) : '—'
}
</script>

<style lang="scss" scoped>
.state-card {
  height: 100%;
}

.index-box {
  background-color: #F8FBFC;
  border-radius: 6px;
  padding: 16px;
  margin-bottom: 16px;
  
  .index-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
  }
  
  .index-label {
    font-size: 14px;
    font-weight: bold;
    color: var(--rppg-text-main);
  }
  
  .index-val {
    .num {
      font-size: 24px;
      font-weight: bold;
      color: var(--rppg-text-main);
      margin-right: 6px;
    }
    .level {
      font-size: 14px;
      color: var(--rppg-primary);
      font-weight: bold;
    }
  }
}

.feature-list {
  margin-top: 24px;
  
  .feature-item {
    display: flex;
    align-items: center;
    margin-bottom: 12px;
    
    .feat-name {
      width: 110px;
      font-size: 13px;
      color: var(--rppg-text-main);
      font-weight: bold;
    }
    
    .feat-bar {
      flex: 1;
      padding: 0 16px;
    }
    
    .feat-val {
      width: 40px;
      text-align: right;
      font-size: 13px;
      font-weight: bold;
      color: var(--rppg-text-main);
    }
  }
}
</style>

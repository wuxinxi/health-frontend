<template>
  <div class="physio-grid-container">
    <div class="rppg-card physiology-card">
      <div class="card-header">RPPG PHYSIOLOGY</div>
      <div class="card-title">短时生理参考</div>
      <div class="sub-text">来自本次短时视频的生理信号参考，不代表医疗或心理诊断。</div>

      <div class="metric-section-grid">
        <section class="metric-group hrv-group">
          <div class="group-heading">
            <div>
              <div class="group-title">HRV 指标</div>
              <div class="group-subtitle">心搏间期的短时波动特征</div>
            </div>
            <span class="confidence-chip">可信度 {{ physiology.hrv?.confidence || '—' }}</span>
          </div>
          <div class="metric-grid hrv-metrics">
            <div class="metric-item"><span>平均 NN 间期</span><strong>{{ physiology.hrv?.meanNn || '—' }}</strong></div>
            <div class="metric-item"><span>RMSSD</span><strong>{{ physiology.hrv?.rmssd || '—' }}</strong></div>
            <div class="metric-item"><span>SDNN</span><strong>{{ physiology.hrv?.sdnn || '—' }}</strong></div>
            <div class="metric-item"><span>pNN50</span><strong>{{ physiology.hrv?.pNN50 || '—' }}</strong></div>
            <div class="metric-item"><span>LF/HF</span><strong>{{ physiology.hrv?.lfhf || '—' }}</strong></div>
            <div class="metric-item"><span>有效搏动</span><strong>{{ physiology.hrv?.validBeatCount || '—' }}</strong></div>
            <div class="metric-item"><span>分析窗口</span><strong>{{ physiology.hrv?.windowSec || '—' }}</strong></div>
          </div>
        </section>

        <section class="metric-group">
          <div class="group-heading">
            <div>
              <div class="group-title">脉搏间期变化</div>
              <div class="group-subtitle">相邻有效脉搏间期的稳定程度</div>
            </div>
            <span class="confidence-chip">可信度 {{ physiology.pulseInterval?.confidence || '—' }}</span>
          </div>
          <div class="metric-grid">
            <div class="metric-item"><span>间期标准差</span><strong>{{ physiology.pulseInterval?.std || '—' }}</strong></div>
            <div class="metric-item"><span>变异系数</span><strong>{{ physiology.pulseInterval?.cv || '—' }}</strong></div>
            <div class="metric-item"><span>有效间期</span><strong>{{ physiology.pulseInterval?.validCount || '—' }}</strong></div>
          </div>
        </section>

        <section class="metric-group compact-group">
          <div class="group-heading">
            <div>
              <div class="group-title">呼吸参考</div>
              <div class="group-subtitle">由脉搏幅度包络估算</div>
            </div>
            <span class="confidence-chip warning">可信度 {{ physiology.respiration?.confidence || '—' }}</span>
          </div>
          <div class="hero-metric">
            <strong>{{ physiology.respiration?.rate || '—' }}</strong>
            <span>短时呼吸频率参考</span>
          </div>
        </section>

        <section class="metric-group compact-group">
          <div class="group-heading">
            <div>
              <div class="group-title">脉搏幅度</div>
              <div class="group-subtitle">归一化相对幅度，不跨设备比较</div>
            </div>
            <span class="confidence-chip">可信度 {{ physiology.pulseAmplitude?.confidence || '—' }}</span>
          </div>
          <div class="metric-grid">
            <div class="metric-item"><span>中位幅度</span><strong>{{ physiology.pulseAmplitude?.median || '—' }}</strong></div>
            <div class="metric-item"><span>幅度变异</span><strong>{{ physiology.pulseAmplitude?.cv || '—' }}</strong></div>
          </div>
        </section>
      </div>
    </div>

    <div class="rppg-card behavior-card">
      <div class="card-header">FULL VIDEO BEHAVIOR</div>
      <div class="card-title">面部行为指标</div>
      <div class="sub-text">基于完整视频时序统计，而不是单张关键帧推断。</div>

      <div class="behavior-grid">
        <div class="behavior-item"><span>闭眼时间占比</span><strong>{{ behavior.blinkRate }}</strong><small>可信度 {{ behavior.blinkConf }}</small></div>
        <div class="behavior-item"><span>眨眼频率</span><strong>{{ behavior.blinkFreq }}</strong><small>可信度 {{ behavior.blinkFreqConf }}</small></div>
        <div class="behavior-item"><span>最长闭眼时长</span><strong>{{ behavior.maxCloseEye }}</strong><small>可信度 {{ behavior.maxCloseEyeConf }}</small></div>
        <div class="behavior-item"><span>长闭眼事件</span><strong>{{ behavior.longCloseEvent }}</strong><small>可信度 {{ behavior.longCloseEventConf }}</small></div>
        <div class="behavior-item"><span>嘴部张开占比</span><strong>{{ behavior.mouthOpen }}</strong><small>可信度 {{ behavior.mouthOpenConf }}</small></div>
        <div v-if="behavior.yawnEvent" class="behavior-item"><span>疑似哈欠事件</span><strong>{{ behavior.yawnEvent }}</strong><small>可信度 {{ behavior.yawnEventConf }}</small></div>
        <div class="behavior-item"><span>正面朝向占比</span><strong>{{ behavior.frontalFace }}</strong><small>可信度 {{ behavior.frontalFaceConf }}</small></div>
        <div class="behavior-item"><span>头姿稳定性</span><strong>{{ behavior.headStability }}</strong><small>可信度 {{ behavior.headStabilityConf }}</small></div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  physiology: {
    type: Object,
    default: () => ({})
  },
  behavior: {
    type: Object,
    default: () => ({})
  }
})
</script>

<style lang="scss" scoped>
.physio-grid-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.sub-text {
  margin: -10px 0 20px;
  color: var(--rppg-text-secondary);
  font-size: 12px;
}

.metric-section-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.metric-group {
  min-width: 0;
  padding: 18px;
  border: 1px solid var(--rppg-border);
  border-radius: 8px;
  background: linear-gradient(145deg, #fbfdfe 0%, #f5fafc 100%);
}

.hrv-group {
  grid-column: 1 / -1;
}

.group-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
}

.group-title {
  color: var(--rppg-text-main);
  font-size: 16px;
  font-weight: 700;
}

.group-subtitle {
  margin-top: 4px;
  color: var(--rppg-text-secondary);
  font-size: 12px;
}

.confidence-chip {
  flex: none;
  padding: 4px 9px;
  border-radius: 12px;
  background: rgba(0, 136, 168, .1);
  color: var(--rppg-primary);
  font-size: 11px;
  font-weight: 600;

  &.warning {
    background: rgba(230, 162, 60, .12);
    color: #c77800;
  }
}

.metric-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.hrv-metrics {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.metric-item,
.behavior-item {
  min-width: 0;
  padding: 13px 14px;
  border-radius: 6px;
  background: #fff;
  box-shadow: inset 3px 0 0 rgba(0, 136, 168, .18);

  span {
    display: block;
    margin-bottom: 7px;
    color: var(--rppg-text-secondary);
    font-size: 12px;
  }

  strong {
    color: var(--rppg-text-main);
    font-size: 18px;
    font-weight: 700;
  }
}

.hero-metric {
  display: flex;
  align-items: baseline;
  gap: 12px;
  padding: 20px;
  border-radius: 6px;
  background: #fff;

  strong {
    color: var(--rppg-primary);
    font-size: 28px;
  }

  span {
    color: var(--rppg-text-secondary);
    font-size: 12px;
  }
}

.behavior-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.behavior-item {
  small {
    display: block;
    margin-top: 7px;
    color: var(--rppg-primary);
    font-size: 10px;
  }
}

@media (max-width: 1400px) {
  .metric-section-grid,
  .hrv-metrics {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .hrv-group {
    grid-column: auto;
  }

  .behavior-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>

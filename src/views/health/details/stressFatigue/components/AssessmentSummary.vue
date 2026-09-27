<template>
  <div id="full-ai-assessment" class="rppg-card assessment-card">
    <div class="card-header">COMPREHENSIVE AI ASSESSMENT</div>
    <div class="header-flex">
      <div class="card-title">综合 AI 评估结果</div>
      <div class="status-badge">{{ assessment.statusLabel || '暂不可用' }}</div>
    </div>
    
    <div class="content-body">
      <p v-if="assessment.summary">{{ assessment.summary }}</p>
      <el-empty v-else description="暂无综合评估结论" :image-size="70" />
      
      <p v-if="assessment.autonomicObservation" class="sub-p">
        <strong>生理信号参考：</strong> {{ assessment.autonomicObservation }}
      </p>
      
      <p v-if="assessment.dailyManifestations" class="sub-p">
        <strong>近期主观表现：</strong> {{ assessment.dailyManifestations }}
      </p>
      
      <h3 v-if="assessment.lifestyleAdvice?.length" class="section-heading">生活健康建议</h3>
      <ul v-if="assessment.lifestyleAdvice?.length" class="advice-list">
        <li v-for="(advice, index) in assessment.lifestyleAdvice" :key="index">{{ advice }}</li>
      </ul>
      
      <div class="disclaimer">
        {{ assessment.disclaimer || '本结果仅作健康提示，不用于疾病诊断。' }}
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  assessment: {
    type: Object,
    default: () => ({})
  }
})
</script>

<style lang="scss" scoped>
.header-flex {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  
  .card-title {
    margin-bottom: 0;
  }
  
  .status-badge {
    color: var(--rppg-primary);
    font-weight: bold;
    font-size: 16px;
  }
}

.content-body {
  font-size: 14px;
  color: #303133;
  line-height: 1.8;
  
  p {
    margin-top: 0;
    margin-bottom: 16px;
    text-align: justify;
  }
  
  .sub-p {
    color: #606266;
    strong {
      color: #303133;
    }
  }
}

.section-heading {
  font-size: 16px;
  font-weight: bold;
  color: #303133;
  margin: 24px 0 12px 0;
}

.advice-list {
  padding-left: 20px;
  margin: 0 0 24px 0;
  color: #606266;
  
  li {
    margin-bottom: 8px;
    
    &::marker {
      color: var(--rppg-primary);
    }
  }
}

.disclaimer {
  font-size: 12px;
  color: #909399;
  border-top: 1px dashed #E4E7ED;
  padding-top: 16px;
}
</style>
